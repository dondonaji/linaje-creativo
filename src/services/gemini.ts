import { GoogleGenAI, Type } from "@google/genai";
import { CurrentFigureInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getCreativeInfo(figures: {name: string, id: string}[]): Promise<CurrentFigureInfo[]> {
  const names = figures.map(f => f.name).join(', ');
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `El usuario está construyendo su árbol genealógico creativo. Ha seleccionado a los siguientes referentes: ${names}. 
    Para cada uno, proporciona:
    1. Una breve descripción de su esencia creativa (máximo 2 oraciones).
    2. Una lista de 4 a 6 referentes creativos (personas reales, artistas, pensadores, escritores, músicos, directores, etc.) que influyeron en ellos o con los que tienen un fuerte vínculo.
    Para cada referente sugerido, incluye 2 o 3 "tags" (palabras clave, ej: "Surrealismo", "Innovación", "Rebeldía").
    Devuelve un JSON estrictamente con este formato.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  connection: { type: Type.STRING, description: "Breve explicación de la conexión o influencia" },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["name", "connection", "tags"]
              }
            }
          },
          required: ["name", "description", "suggestions"]
        }
      }
    }
  });

  let rawText = response.text || "[]";
  rawText = rawText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
  const data = JSON.parse(rawText);
  
  return figures.map((fig, index) => {
    // Try to match by name, fallback to index
    const info = data.find((d: any) => 
      d.name.toLowerCase().includes(fig.name.toLowerCase()) || 
      fig.name.toLowerCase().includes(d.name.toLowerCase())
    ) || data[index];

    return {
      id: fig.id,
      name: info?.name || fig.name,
      description: info?.description || "Un referente fundamental en este linaje creativo.",
      suggestions: (info?.suggestions || []).map((s: any) => ({
        id: crypto.randomUUID(),
        name: s.name,
        connection: s.connection,
        tags: s.tags || [],
        parentId: fig.id
      }))
    };
  });
}

export async function generateTreeSynthesis(nodes: import('../types').Node[], userName: string): Promise<import('../types').TreeSynthesis> {
  const treeDescription = nodes.map(n => `- ${n.name} (Nivel ${n.level})${n.tags ? ` [Tags: ${n.tags.join(', ')}]` : ''}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analiza el siguiente árbol genealógico creativo. El usuario "${userName}" está en la raíz (Nivel 0), heredando de todos estos referentes:
    
    ${treeDescription}
    
    Genera una síntesis profunda y poética de este linaje:
    1. creativeDna: Un párrafo inspirador sobre el ADN creativo resultante que hereda el usuario. ¿Qué mezcla única se forma?
    2. metaConnections: Identifica 3 a 5 temas, conceptos, movimientos o energías que conectan a varios de estos referentes a través de las generaciones (meta-conexiones).
    3. advice: Un consejo final poderoso para el usuario sobre cómo portar esta antorcha.
    
    Devuelve un JSON estrictamente con este formato.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          creativeDna: { type: Type.STRING },
          metaConnections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                theme: { type: Type.STRING },
                description: { type: Type.STRING },
                figures: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Nombres de los referentes que comparten esta conexión" }
              },
              required: ["theme", "description", "figures"]
            }
          },
          advice: { type: Type.STRING }
        },
        required: ["creativeDna", "metaConnections", "advice"]
      }
    }
  });

  let rawText = response.text || "{}";
  rawText = rawText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
  return JSON.parse(rawText);
}
