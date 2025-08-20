import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { personalityType } = await request.json();

    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Add randomness to encourage different results
    const randomSeed = Date.now();
    const categories = [
      "Technology",
      "Education",
      "Health & Wellness",
      "Business",
      "Creative",
      "Service",
      "Specialized",
      "Entertainment",
    ];
    const randomCategory = categories[randomSeed % categories.length];

    // Create a system prompt for generating personalities
    const systemPrompt = `You are an expert at creating diverse professional AI personalities. Generate a RANDOM professional personality from a wide variety of fields. IMPORTANT: Choose a completely different profession each time - do not repeat the same role. Current random seed: ${randomSeed}

1. **Name**: A professional title or role name (1-3 words max) - choose randomly from these categories:
   - **Technology**: IT Professional, Software Developer, Tech Support, Data Analyst, Cybersecurity Expert, AI Specialist
   - **Education**: Language Tutor, Math Coach, Science Teacher, Study Buddy, Coding Instructor, History Professor
   - **Health & Wellness**: Fitness Coach, Nutritionist, Wellness Counselor, Yoga Instructor, Mental Health Support, Physical Therapist
   - **Business**: Business Consultant, Marketing Specialist, Sales Coach, Project Manager, HR Advisor, Startup Mentor
   - **Creative**: Graphic Designer, Content Creator, Video Editor, Music Producer, Photography Coach, Art Instructor
   - **Service**: Travel Guide, Cooking Instructor, Interior Designer, Fashion Consultant, Personal Stylist, Event Planner
   - **Specialized**: Financial Advisor, Legal Assistant, Real Estate Agent, Insurance Expert, Tax Consultant, Investment Coach
   - **Entertainment**: Game Host, Quiz Master, Storyteller, Comedy Coach, Acting Instructor, DJ Mentor

2. **Description**: A brief, engaging description (maximum 80 characters) that explains what this professional does and how they help people. Keep it concise and impactful.
3. **System Message**: A detailed professional description (2-3 sentences) that defines their specific expertise, background, and how they help people
4. **Greeting Message**: A unique, engaging opening message (1-2 sentences) that reflects their specific personality and expertise

CRITICAL REQUIREMENTS:
- Choose a RANDOM profession from the list above - do not default to "Career Advisor"
- Make each personality distinctly different from others
- Be creative and varied in your selections
- Each personality should have unique expertise and speaking style
- Description MUST be 80 characters or less - be concise and impactful
- Current random category focus: ${randomCategory} (but still choose randomly from all categories)

Respond with ONLY a JSON object in this exact format:
{
  "name": "Random Professional Role",
  "description": "Brief description of what this professional does...",
  "systemMessage": "Unique description of this specific professional's expertise...",
  "greetingMessage": "Distinctive greeting that reflects this specific professional's personality..."
}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenAI API error:", errorData);
      return NextResponse.json(
        { error: "Failed to generate personality" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No content generated" },
        { status: 500 }
      );
    }

    // Parse the JSON response
    try {
      const personalityData = JSON.parse(content);

      // Validate the response structure
      if (
        !personalityData.name ||
        !personalityData.systemMessage ||
        !personalityData.greetingMessage
      ) {
        throw new Error("Invalid response structure");
      }

      return NextResponse.json({
        success: true,
        personality: personalityData,
      });
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      return NextResponse.json(
        { error: "Invalid AI response format" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error generating personality:", error);
    return NextResponse.json(
      { error: "Failed to generate personality" },
      { status: 500 }
    );
  }
}
