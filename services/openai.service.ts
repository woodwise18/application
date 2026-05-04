import { OPENAI_API_KEY } from '@/lib/config';

export interface Material {
  name: string;
  quantity: string;
}

export interface Recipe {
  name: string;
  ingredients: string[];
  instructions: string[];
}

export interface TreatmentStep {
  title: string;
  description: string;
  steps: string[];
  scheduledDate?: string;
  duration?: string;
}

export interface MaintenanceSchedule {
  title: string;
  description: string;
  scheduledDate: string;
  frequency: string;
  priority: string;
}

export interface TreatmentData {
  furnitureType: string;
  placement: string;
  defectType: string;
  defectDescription: string;
  materialsNeeded: Material[];
  diyRecipes: Recipe[];
  treatmentSteps: TreatmentStep[];
  maintenanceSchedule?: MaintenanceSchedule[];
}

export class OpenAIService {
  private static apiKey = OPENAI_API_KEY;
  private static apiUrl = 'https://api.openai.com/v1/chat/completions';

  static detectWood(imageBase64: string): Promise<boolean> {
    // Verify API key is configured
    if (!this.apiKey || this.apiKey.length < 20) {
      throw new Error('OpenAI API key is not properly configured. Please check lib/config.ts');
    }
    
    return this._detectWood(imageBase64);
  }

  private static async _detectWood(imageBase64: string): Promise<boolean> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    const prompt = `Analyze this image and determine if it contains wooden furniture (chair, table, cabinet, etc.). 
    
Respond with ONLY a JSON object in this exact format:
{
  "isWood": true/false,
  "confidence": "high/medium/low",
  "reason": "brief explanation"
}`;

    try {
      // Ensure base64 has proper format for OpenAI
      let formattedImage = imageBase64;
      if (!imageBase64.startsWith('data:image/')) {
        formattedImage = `data:image/jpeg;base64,${imageBase64}`;
      }

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are an expert at identifying wooden furniture in images. Respond only with JSON.',
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: formattedImage,
                  },
                },
              ],
            },
          ],
          max_tokens: 200,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to detect wood');
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid response format');
      }

      const result = JSON.parse(jsonMatch[0]);
      
      return result.isWood;
    } catch (error: any) {
      throw new Error('Failed to detect wood in image');
    }
  }

  /**
   * Analyze image for defects (initial analysis before furniture type selection)
   * This matches the web platform's analyze-image API
   */
  static async analyzeImageForDefects(imageBase64: string): Promise<{
    isWood: boolean;
    defectType: string;
    defectDescription: string;
    severity?: string;
    defects?: string[];
    reason?: string;
    hasDefects?: boolean;
  }> {
    if (!this.apiKey || this.apiKey.length < 20) {
      throw new Error('OpenAI API key is not properly configured. Please check lib/config.ts');
    }

    console.log('🔑 Using OpenAI API key:', this.apiKey.substring(0, 20) + '...');

    const prompt = `Analyze this image with STRICT requirements:

REQUIREMENT 1: Must be WOODEN furniture
- Look for wood grain, texture, natural patterns
- If NOT wood (plastic, metal, fabric, paper, etc.), respond with isWood: false

REQUIREMENT 2: Must have VISIBLE DEFECTS (ONLY these 3 types)
- Scratches (light/moderate/severe)
- Mold or mildew (light/moderate/severe)
- Cracks or splits (light/moderate/severe)

CRITICAL RULE: Return ONLY ONE defect type - the MOST SEVERE one
- If multiple defects exist, analyze which one causes the MOST DAMAGE to the wood
- Severity ranking: Severe > Moderate > Light
- If same severity level, prioritize: Cracks > Mold > Scratches
- Example: If "light mold" and "severe scratches" exist, return ONLY "Scratches Detected"
- Example: If "moderate cracks" and "moderate scratches" exist, return ONLY "Cracks Detected"

IMPORTANT: ONLY detect these 3 defect types. Ignore all other issues like:
- Discoloration
- Water damage
- Worn finish
- Peeling or chipped finish
- Dents or dings
- Any other defects

If NO cracks, mold, or scratches are found, respond with hasDefects: false

Respond in this EXACT JSON format:
{
  "isWood": true or false,
  "reason": "Brief explanation if not wood",
  "hasDefects": true or false,
  "defectType": "ONLY ONE defect (ONLY: 'Scratches Detected', 'Mold Found', or 'Cracks Detected')",
  "defectDescription": "Detailed description of ONLY the most severe defect",
  "severity": "Light" or "Moderate" or "Severe"
}

IMPORTANT:
- If isWood is false, only include: isWood, reason
- If hasDefects is false, only include: isWood, hasDefects, reason: "No cracks, mold, or scratches detected. Your furniture appears to be in good condition."
- Return ONLY the MOST SEVERE defect, not multiple defects
- Be ACCURATE: only report the single most damaging defect you can clearly see
- IGNORE all other types of damage`;

    try {
      // Ensure base64 has proper format for OpenAI
      let formattedImage = imageBase64;
      if (!imageBase64.startsWith('data:image/')) {
        formattedImage = `data:image/jpeg;base64,${imageBase64}`;
      }

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are an expert in wood furniture analysis. Your task is to verify: 1) Image shows wooden furniture, 2) Identify ONLY the SINGLE MOST SEVERE defect from these 3 types: CRACKS, SCRATCHES, or MOLD. If multiple defects exist, return ONLY the one that causes the most damage to the wood. Severity ranking: Severe > Moderate > Light. If same severity, prioritize: Cracks > Mold > Scratches. You MUST NOT detect any other defect types. Ignore water damage, discoloration, worn finish, peeling, dents, and all other issues. Respond only with JSON.',
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: formattedImage,
                  },
                },
              ],
            },
          ],
          max_tokens: 1000,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to analyze image');
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response from OpenAI');
      }

      const analysisData = JSON.parse(jsonMatch[0]);

      if (analysisData.isWood === false) {
        return {
          isWood: false,
          defectType: '',
          defectDescription: '',
          reason: analysisData.reason || 'The image does not appear to show wooden furniture or is not clear enough.'
        };
      }

      if (analysisData.hasDefects === false) {
        return {
          isWood: true,
          hasDefects: false,
          defectType: 'No Issues Found',
          defectDescription: 'No cracks, mold, or scratches detected. Your furniture appears to be in good condition.',
          reason: 'No cracks, mold, or scratches detected. Your furniture appears to be in good condition.'
        };
      }

      return analysisData;
    } catch (error: any) {
      throw error;
    }
  }

  static async analyzeFurniture(
    imageBase64: string,
    furnitureType: string,
    placement: string
  ): Promise<TreatmentData> {
    if (!this.apiKey || this.apiKey.length < 20) {
      throw new Error('OpenAI API key is not properly configured. Please check lib/config.ts');
    }

    console.log('🔑 Using OpenAI API key:', this.apiKey.substring(0, 20) + '...');

    const prompt = `Analyze this ${placement} ${furnitureType} made of mahogany wood. Identify ONLY the SINGLE MOST SEVERE defect from these 3 types:
- Cracks or splits
- Scratches
- Mold or mildew

CRITICAL: If multiple defects exist, return treatment for ONLY the MOST SEVERE one.
Severity ranking: Severe > Moderate > Light
If same severity, prioritize: Cracks > Mold > Scratches

IGNORE all other issues (discoloration, water damage, worn finish, peeling, dents, etc.)

Provide:
1. Defect type and severity (ONLY if cracks, scratches, or mold are found)
2. Materials needed for treatment
3. DIY solution recipes (if applicable)
4. Step-by-step treatment guide with multiple phases (Preparation, Initial Cleaning, Deep Cleaning, Drying, Protection & Prevention)
5. Maintenance schedule with specific dates

IMPORTANT: Generate a comprehensive treatment plan with SPECIFIC DATES AND TIMES for each task.
Current date and time: ${new Date().toISOString()}

Format your response as JSON with this EXACT structure:
{
  "furnitureType": "${furnitureType}",
  "placement": "${placement}",
  "defectType": "string (ONLY: 'Crack Detected', 'Scratches Detected', or 'Mold Found')",
  "defectDescription": "string (brief description of the cracks, scratches, or mold)",
  "materialsNeeded": [
    {"name": "Material name", "quantity": "optional quantity"}
  ],
  "diyRecipes": [
    {
      "name": "Recipe name",
      "ingredients": ["ingredient 1", "ingredient 2"],
      "instructions": ["step 1", "step 2"]
    }
  ],
  "treatmentSteps": [
    {
      "title": "Phase name (e.g., Preparation, Cleaning, Repair, Drying, Protection)",
      "description": "Brief description",
      "steps": ["detailed step 1", "detailed step 2", "detailed step 3"],
      "scheduledDate": "ISO 8601 date string (e.g., 2026-05-15T10:00:00.000Z)",
      "duration": "estimated time in hours (e.g., 2)"
    }
  ],
  "maintenanceSchedule": [
    {
      "title": "Maintenance task title",
      "description": "What needs to be done",
      "scheduledDate": "ISO 8601 date string",
      "frequency": "once, weekly, monthly, quarterly, semi-annually, annually",
      "priority": "low, medium, high"
    }
  ]
}

SCHEDULING GUIDELINES:
- Treatment steps should be scheduled starting from today, with appropriate intervals (e.g., drying time 24-48 hours)
- Include immediate tasks (today), short-term tasks (1-7 days), and follow-up tasks (1-2 weeks)
- Maintenance schedule should include:
  * First inspection (1 week after treatment completion)
  * Monthly check (30 days)
  * Quarterly maintenance (90 days)
  * Semi-annual deep inspection (180 days)
  * Annual refinishing (365 days)
- Use realistic time estimates based on the defect severity
- All dates must be in ISO 8601 format with timezone
- Schedule times during typical working hours (9 AM - 5 PM)

Provide comprehensive, practical advice for mahogany furniture care with 5-7 treatment phases and specific scheduled dates.
REMEMBER: Only address cracks, scratches, or mold. Ignore all other defects.`;

    try {
      // Ensure base64 has proper format for OpenAI
      let formattedImage = imageBase64;
      if (!imageBase64.startsWith('data:image/')) {
        formattedImage = `data:image/jpeg;base64,${imageBase64}`;
      }

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            {
              role: 'system',
              content: 'You are an expert in mahogany wood furniture care and maintenance. Analyze furniture images and provide detailed treatment recommendations. CRITICAL: You MUST identify ONLY the SINGLE MOST SEVERE defect from these 3 types: CRACKS, SCRATCHES, and MOLD. If multiple defects exist, analyze which causes the most damage and provide treatment for ONLY that one. Severity ranking: Severe > Moderate > Light. If same severity, prioritize: Cracks > Mold > Scratches. Completely ignore all other issues including water damage, discoloration, worn finish, peeling, dents, warping, or any other defects. Always assume the furniture is made of mahogany wood.',
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: formattedImage,
                  },
                },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to analyze furniture');
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Invalid JSON response from OpenAI');
      }

      const treatmentData: TreatmentData = JSON.parse(jsonMatch[0]);
      
      return treatmentData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to analyze furniture');
    }
  }
}
