import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const getClient = () =>
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
  });

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert email triage specialist. Analyze the provided emails and:
1. Categorize each email into one of: Urgent/Action Required, FYI/Informational, Newsletter/Digest, Archive/Noise
2. Score urgency from 1-10 with reasoning
3. Suggest a brief response strategy or action
4. Identify any emails that are good candidates for auto-archive

Format output clearly with categories and reasoning.`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
