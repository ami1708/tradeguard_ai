import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const { holdings } = await req.json();

  const totalValue = holdings.reduce(
    (sum: number, h: { quantity: number; currentPrice: number }) => sum + h.quantity * h.currentPrice,
    0
  );

  const portfolioSummary = holdings.map((h: {
    name: string; ticker: string; quantity: number;
    buyPrice: number; currentPrice: number;
  }) => {
    const value = h.quantity * h.currentPrice;
    const pnl = ((h.currentPrice - h.buyPrice) / h.buyPrice * 100).toFixed(1);
    const allocation = (value / totalValue * 100).toFixed(1);
    return `${h.name} (${h.ticker}): ${allocation}% of portfolio, P&L: ${pnl}%, Value: ₹${value.toLocaleString("en-IN")}`;
  }).join("\n");

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [{
      role: "user",
      content: `You are a senior portfolio risk analyst. Analyze this Indian stock portfolio and return ONLY valid JSON with no markdown.

Portfolio (Total Value: ₹${totalValue.toLocaleString("en-IN")}):
${portfolioSummary}

Return this exact JSON structure:
{
  "riskScore": <number 0-100, higher = more risk>,
  "riskLevel": <"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">,
  "riskSummary": <one sentence overall assessment>,
  "alerts": [
    { "type": <"danger" | "warning" | "info">, "title": <string>, "message": <string> }
  ],
  "rebalancing": [
    { "ticker": <string>, "action": <"REDUCE" | "INCREASE" | "HOLD">, "currentAllocation": <number>, "targetAllocation": <number>, "reason": <string> }
  ],
  "sectorAnalysis": <string about sector concentration risk>,
  "topRisk": <biggest single risk in one sentence>,
  "recommendation": <2-3 sentence actionable recommendation>
}`
    }]
  });

  const text = (message.content[0] as { type: string; text: string }).text;
  const analysis = JSON.parse(text);
  return NextResponse.json(analysis);
}
