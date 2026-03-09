import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ProductInput {
  name: string;
  description: string;
}

interface CategorizationResult {
  primaryCategory: string;
  subCategory: string;
  tags: string[];
  sustainabilityFilters: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { name, description }: ProductInput = await req.json();

    if (!name) {
      return new Response(
        JSON.stringify({ error: "Product name is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: categories } = await supabase
      .from("categories")
      .select("name");

    const { data: filters } = await supabase
      .from("sustainability_filters")
      .select("name");

    const categoryList = categories?.map((c) => c.name).join(", ") || "";
    const filterList = filters?.map((f) => f.name).join(", ") || "";

    const prompt = `Analyze this product and provide categorization in JSON format.

Product Name: ${name}
Product Description: ${description || "No description provided"}

Available Categories: ${categoryList}

Available Sustainability Filters: ${filterList}

Please respond with ONLY a valid JSON object (no markdown, no code blocks) in this exact format:
{
  "primaryCategory": "exact category name from the list",
  "subCategory": "specific sub-category suggestion",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "sustainabilityFilters": ["filter1", "filter2"]
}

Rules:
- Select primaryCategory from the available categories list only
- Generate 5-10 relevant SEO-friendly tags
- Select only applicable sustainability filters from the available list
- Tags should be lowercase, hyphenated, and SEO-optimized
- Only include sustainability filters that genuinely apply to this product`;

    const mixtralResponse = await fetch(
      "https://api.mistral.ai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("MISTRAL_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "mistral-large-latest",
          messages: [
            {
              role: "system",
              content:
                "You are a product categorization expert. Respond only with valid JSON, no markdown formatting.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.1,
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!mixtralResponse.ok) {
      const error = await mixtralResponse.text();
      return new Response(
        JSON.stringify({ error: "AI categorization failed", details: error }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const aiResult = await mixtralResponse.json();
    let categorization: CategorizationResult;

    try {
      const content = aiResult.choices[0].message.content;
      categorization = JSON.parse(content);
    } catch (parseError) {
      return new Response(
        JSON.stringify({
          error: "Failed to parse AI response",
          details: parseError.message,
          raw: aiResult.choices?.[0]?.message?.content ?? "no content",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: categoryData } = await supabase
      .from("categories")
      .select("id")
      .eq("name", categorization.primaryCategory)
      .maybeSingle();

    if (!categoryData) {
      return new Response(
        JSON.stringify({
          error: "Invalid category returned by AI",
          category: categorization.primaryCategory,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: product, error: productError } = await supabase
      .from("products")
      .insert({
        name,
        description: description || "",
        primary_category_id: categoryData.id,
        sub_category: categorization.subCategory,
      })
      .select()
      .single();

    if (productError) {
      return new Response(
        JSON.stringify({ error: "Failed to create product", details: productError }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    for (const tagName of categorization.tags) {
      const { data: existingTag } = await supabase
        .from("tags")
        .select("id")
        .eq("name", tagName)
        .maybeSingle();

      let tagId: string;

      if (existingTag) {
        tagId = existingTag.id;
      } else {
        const { data: newTag } = await supabase
          .from("tags")
          .insert({ name: tagName })
          .select("id")
          .single();
        tagId = newTag!.id;
      }

      await supabase.from("product_tags").insert({
        product_id: product.id,
        tag_id: tagId,
      });
    }

    for (const filterName of categorization.sustainabilityFilters) {
      const { data: filterData } = await supabase
        .from("sustainability_filters")
        .select("id")
        .eq("name", filterName)
        .maybeSingle();

      if (filterData) {
        await supabase.from("product_filters").insert({
          product_id: product.id,
          filter_id: filterData.id,
        });
      }
    }

    const response = {
      success: true,
      productId: product.id,
      categorization: {
        primaryCategory: categorization.primaryCategory,
        subCategory: categorization.subCategory,
        tags: categorization.tags,
        sustainabilityFilters: categorization.sustainabilityFilters,
      },
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        details: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});