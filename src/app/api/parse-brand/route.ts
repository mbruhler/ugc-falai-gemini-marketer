import { NextRequest, NextResponse } from 'next/server';
import { fetchAndParse } from '@/lib/scraper';
import { createGoogleAIClient, generateText } from '@/lib/google-ai';
import { BrandTone } from '@/types';

interface ParseBrandRequest {
  url: string;
  googleApiKey: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: ParseBrandRequest = await request.json();

    if (!body.url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    if (!body.googleApiKey) {
      return NextResponse.json(
        { error: 'Google API Key is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(body.url);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Fetch and parse the website
    let scrapedData;
    try {
      scrapedData = await fetchAndParse(parsedUrl.href);
    } catch (error) {
      return NextResponse.json(
        {
          error: 'Failed to fetch page',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 400 }
      );
    }

    // Use Gemini to analyze the brand
    const client = createGoogleAIClient(body.googleApiKey);

    const prompt = `Analyze this website content and extract brand information. Return a JSON object with the following structure:
{
  "name": "company/brand name",
  "tone": "formal" | "casual" | "friendly" | "professional",
  "tagline": "brand tagline or slogan if found",
  "products": ["list", "of", "products", "or", "services"],
  "targetAudience": "description of target audience",
  "values": ["brand", "values"],
  "primaryColor": "#hex color if identifiable from description",
  "secondaryColor": "#hex color if identifiable"
}

Website title: ${scrapedData.title || 'Unknown'}
Website description: ${scrapedData.description || 'None'}
Found colors on page: ${scrapedData.colors.join(', ') || 'None'}
Main content excerpt:
${scrapedData.text.slice(0, 2000)}

Return ONLY valid JSON, no markdown formatting or explanation.`;

    let analysisResult;
    try {
      const response = await generateText(client, prompt);
      // Clean the response - remove markdown code blocks if present
      let cleanedResponse = response.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.slice(7);
      }
      if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.slice(3);
      }
      if (cleanedResponse.endsWith('```')) {
        cleanedResponse = cleanedResponse.slice(0, -3);
      }
      analysisResult = JSON.parse(cleanedResponse.trim());
    } catch (error) {
      return NextResponse.json(
        {
          error: 'AI parsing failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

    // Build response
    const fieldsFound: string[] = [];
    const fieldsMissing: string[] = [];

    const checkField = (value: unknown, fieldName: string) => {
      if (value && (typeof value !== 'string' || value.trim())) {
        fieldsFound.push(fieldName);
        return true;
      }
      fieldsMissing.push(fieldName);
      return false;
    };

    checkField(analysisResult.name, 'name');
    checkField(scrapedData.logoUrl, 'logoUrl');
    checkField(analysisResult.primaryColor || scrapedData.colors[0], 'colors.primary');
    checkField(analysisResult.secondaryColor || scrapedData.colors[1], 'colors.secondary');
    checkField(analysisResult.tone, 'tone');
    checkField(analysisResult.tagline, 'tagline');
    checkField(analysisResult.products?.length > 0, 'products');
    checkField(analysisResult.targetAudience, 'targetAudience');
    checkField(analysisResult.values?.length > 0, 'values');

    const validTones: BrandTone[] = ['formal', 'casual', 'friendly', 'professional'];
    const tone = validTones.includes(analysisResult.tone) ? analysisResult.tone : null;

    return NextResponse.json({
      brand: {
        name: analysisResult.name || null,
        logoUrl: scrapedData.logoUrl,
        colors: {
          primary: analysisResult.primaryColor || scrapedData.colors[0] || null,
          secondary: analysisResult.secondaryColor || scrapedData.colors[1] || null,
          accent: scrapedData.colors[2] || null,
        },
        fonts: {
          heading: null,
          body: null,
        },
        tone,
        tagline: analysisResult.tagline || null,
        products: analysisResult.products || [],
        targetAudience: analysisResult.targetAudience || null,
        values: analysisResult.values || [],
      },
      fieldsFound,
      fieldsMissing,
    });
  } catch (error) {
    console.error('Parse brand error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
