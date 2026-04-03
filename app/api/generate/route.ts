import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || process.env.OPENAI_API_KEY || '',
  baseURL: process.env.DEEPSEEK_BASE_URL || undefined,
});

export async function POST(req: NextRequest) {
  try {
    const { documentType, citationStyle, sourceTypes, courtLevel, jurisdiction, rawCitations } = await req.json();

    const styleGuide = citationStyle === 'bluebook' ? 'The Bluebook: A Uniform System of Citation (21st ed.)' :
                        citationStyle === 'alwd' ? 'ALWD Citation Guide' :
                        citationStyle === 'local-rules' ? 'Local Court Rules' : 'Chicago Manual of Style (legal footnotes)';

    const prompt = `You are an expert legal citation specialist. Format and analyze legal citations according to ${styleGuide}.

## INPUT
- **Document Type:** ${documentType}
- **Citation Style:** ${styleGuide}
- **Source Types:** ${sourceTypes}
- **Court Level:** ${courtLevel}${jurisdiction ? ` (Jurisdiction: ${jurisdiction})` : ''}
- **Raw Citations to Format:**
${rawCitations || 'No citations provided — generate examples based on source types selected'}

## OUTPUT FORMAT
Produce a comprehensive citation formatting and verification report in markdown:

### 📋 CITATION STYLE SUMMARY
Brief overview of the key formatting rules for ${styleGuide} as applied to this document type and court level.

### ✅ PROPERLY FORMATTED CITATIONS
Format each citation in a clear table:
| # | Source Type | Short Form | Full Form (Proper Format) | Pinpoint Cite Format |
|---|------------|------------|--------------------------|----------------------|
| 1 | ... | ... | ... | ... |

### 🔗 CITATION CHAIN / ID CASCADE
Show how citations should cascade in the document:
- First citation format (full)
- Subsequent citation format (id./Ibid. vs. short form)
- Explain any parenthetical authorities needed

### 🔍 SOURCE VERIFICATION
For each citation, note:
- Reporter volume and page (verified pattern)
- Court and year
- Parallel citations (if applicable)
- Subsequent history (e.g., cert. denied, reh'g denied)

### ⚠️ COMMON ERRORS FLAGGED
Table of typical errors to avoid:
| Error Type | Example Wrong | Corrected | Rule Reference |
|-----------|--------------|-----------|---------------|

### 📐 SIGNAL USAGE GUIDE
Explain when to use: id./ibid., supra, infra, accord, see, e.g., cf., Contra, But see

### 🏛️ COURT-SPECIFIC VARIATIONS
Note any deviations from standard ${styleGuide} required for ${courtLevel}${jurisdiction ? ` in ${jurisdiction}` : ''}.

---

IMPORTANT: Format all citations precisely. Use correct Bluebook/ALWD abbreviations. If citations are provided, format them accurately. If generating examples, use well-known landmark cases.`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content || 'No output generated.';
    return NextResponse.json({ output });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Generation failed' }, { status: 500 });
  }
}
