export async function categorizeProduct(name, description, categoryList, filterList) {
  const prompt = `Analyze this product and provide categorization in JSON format.

Product Name: ${name}
Product Description: ${description || 'No description provided'}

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

  const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'system',
          content: 'You are a product categorization expert. Respond only with valid JSON, no markdown formatting.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI categorization failed: ${errorText}`);
  }

  const aiResult = await response.json();
  const content = aiResult.choices[0].message.content;

  try {
    return JSON.parse(content);
  } catch (err) {
    throw new Error(`Failed to parse AI response: ${err.message}. Raw: ${content}`);
  }
}