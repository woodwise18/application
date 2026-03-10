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
}

export interface TreatmentData {
  furnitureType: string;
  placement: string;
  defectType: string;
  defectDescription: string;
  materialsNeeded: Material[];
  diyRecipes: Recipe[];
  treatmentSteps: TreatmentStep[];
}

export class OpenAIService {
  private static apiKey = OPENAI_API_KEY;
  private static apiUrl = 'https://api.openai.com/v1/chat/completions';

  static async detectWood(imageBase64: string): Promise<boolean> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    console.log('🔍 Detecting wood in image...');

    const prompt = `Analyze this image and determine if it contains wooden furniture (chair, table, cabinet, etc.). 
    
Respond with ONLY a JSON object in this exact format:
{
  "isWood": true/false,
  "confidence": "high/medium/low",
  "reason": "brief explanation"
}`;

    try {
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
                    url: imageBase64,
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
      console.log(`✅ Wood detection: ${result.isWood ? 'YES' : 'NO'} (${result.confidence} confidence)`);
      console.log(`   Reason: ${result.reason}`);
      
      return result.isWood;
    } catch (error: any) {
      console.error('❌ Wood detection failed:', error.message);
      throw new Error('Failed to detect wood in image');
    }
  }

  static async analyzeFurniture(
    imageBase64: string,
    furnitureType: string,
    placement: string
  ): Promise<TreatmentData> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured');
    }

    console.log('┌' + '─'.repeat(58) + '┐');
    console.log('│  🔍 AI FURNITURE ANALYSIS STARTED' + ' '.repeat(24) + '│');
    console.log('└' + '─'.repeat(58) + '┘');
    console.log('');
    console.log('📋 Analysis Parameters:');
    console.log(`   • Furniture Type: ${furnitureType}`);
    console.log(`   • Placement: ${placement}`);
    console.log(`   • Model: GPT-4o Vision`);
    console.log('');
    console.log('📸 Image Processing:');
    console.log(`   • Format: Base64 encoded`);
    console.log(`   • Size: ${(imageBase64.length / 1024).toFixed(2)} KB`);
    console.log('');

    const prompt = `Analyze this ${placement} ${furnitureType} made of mahogany wood. Identify any defects (cracks, scratches, mold, discoloration, water damage, etc.) and provide:

1. Defect type and severity
2. Materials needed for treatment
3. DIY solution recipes (if applicable)
4. Step-by-step treatment guide with multiple phases (Preparation, Initial Cleaning, Deep Cleaning, Drying, Protection & Prevention)

Format your response as JSON with this structure:
{
  "furnitureType": "${furnitureType}",
  "placement": "${placement}",
  "defectType": "string (e.g., 'Crack Detected', 'Mold Found')",
  "defectDescription": "string (brief description)",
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
      "title": "Phase name",
      "description": "Brief description",
      "steps": ["step 1", "step 2", "step 3"]
    }
  ]
}

Provide comprehensive, practical advice for mahogany furniture care.`;

    try {
      console.log('🤖 Connecting to OpenAI API...');
      console.log('   • Endpoint: https://api.openai.com/v1/chat/completions');
      console.log('   • Method: POST');
      console.log('');
      console.log('⏳ Sending image to AI for analysis...');
      console.log('   This may take 10-30 seconds...');
      console.log('');
      
      const startTime = Date.now();
      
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
              content: 'You are an expert in mahogany wood furniture care and maintenance. Analyze furniture images and provide detailed treatment recommendations. Always assume the furniture is made of mahogany wood.',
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
                    url: imageBase64,
                  },
                },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);

      console.log(`📡 Response received in ${duration}s`);
      console.log('');

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ API Error Response:');
        console.error(JSON.stringify(errorData, null, 2));
        throw new Error(errorData.error?.message || 'Failed to analyze furniture');
      }

      console.log('✅ API call successful');
      console.log('');
      console.log('📝 Processing AI response...');

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        console.error('❌ No content in AI response');
        throw new Error('No response from OpenAI');
      }

      console.log('✅ Content extracted from response');
      console.log('');
      console.log('🔍 Parsing JSON treatment data...');

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('❌ Invalid JSON format in AI response');
        console.error('Response content:', content.substring(0, 200) + '...');
        throw new Error('Invalid JSON response from OpenAI');
      }

      const treatmentData: TreatmentData = JSON.parse(jsonMatch[0]);
      
      console.log('✅ JSON parsed successfully');
      console.log('');
      console.log('┌' + '─'.repeat(58) + '┐');
      console.log('│  📊 TREATMENT PLAN GENERATED' + ' '.repeat(29) + '│');
      console.log('└' + '─'.repeat(58) + '┘');
      console.log('');
      console.log('🔧 Defect Information:');
      console.log(`   • Type: ${treatmentData.defectType}`);
      console.log(`   • Description: ${treatmentData.defectDescription}`);
      console.log('');
      console.log('📦 Treatment Components:');
      console.log(`   • Materials Needed: ${treatmentData.materialsNeeded.length} items`);
      console.log(`   • DIY Recipes: ${treatmentData.diyRecipes.length} recipes`);
      console.log(`   • Treatment Phases: ${treatmentData.treatmentSteps.length} steps`);
      console.log('');
      console.log('📋 Materials List:');
      treatmentData.materialsNeeded.forEach((material, index) => {
        console.log(`   ${index + 1}. ${material.name}${material.quantity ? ` (${material.quantity})` : ''}`);
      });
      console.log('');
      console.log('🧪 DIY Recipes:');
      treatmentData.diyRecipes.forEach((recipe, index) => {
        console.log(`   ${index + 1}. ${recipe.name}`);
        console.log(`      - Ingredients: ${recipe.ingredients.length}`);
        console.log(`      - Steps: ${recipe.instructions.length}`);
      });
      console.log('');
      console.log('📝 Treatment Phases:');
      treatmentData.treatmentSteps.forEach((step, index) => {
        console.log(`   ${index + 1}. ${step.title}`);
        console.log(`      - ${step.description}`);
        console.log(`      - Actions: ${step.steps.length} steps`);
      });
      console.log('');
      console.log('┌' + '─'.repeat(58) + '┐');
      console.log('│  ✨ ANALYSIS COMPLETE - Treatment plan ready!' + ' '.repeat(11) + '│');
      console.log('└' + '─'.repeat(58) + '┘');
      console.log('');
      
      return treatmentData;
    } catch (error: any) {
      console.error('');
      console.error('┌' + '─'.repeat(58) + '┐');
      console.error('│  ❌ ANALYSIS FAILED' + ' '.repeat(38) + '│');
      console.error('└' + '─'.repeat(58) + '┘');
      console.error('');
      console.error('Error Type:', error.name);
      console.error('Error Message:', error.message);
      console.error('');
      throw new Error(error.message || 'Failed to analyze furniture');
    }
  }
}
