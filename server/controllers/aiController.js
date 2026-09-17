import ai from "../configs/ai.js";
import Resume from "../models/Resume.js";

// Controller for enhancing a resume's professional summary
// POST: /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent || !userContent.trim()) {
            return res.status(400).json({ message: "No content provided" });
        }

        const model = process.env.OPENAI_MODEL || "gemini-3.6-flash";
        const response = await ai.chat.completions.create({
            model,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert resume writer. Enhance the given professional summary to make it compelling, concise, and impactful (3-4 sentences). Emphasize strong accomplishments and skills. Return ONLY the enhanced summary text directly without explanations, introductory remarks, quotes, or markdown headers."
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        });

        const enhancedContent = response.choices[0]?.message?.content?.trim() || "";
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        console.error("Error in enhanceProfessionalSummary:", error.message);
        return res.status(400).json({ message: error.message });
    }
};

// Controller for enhancing a resume's job description
// POST: /api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent || !userContent.trim()) {
            return res.status(400).json({ message: "No content provided" });
        }

        const model = process.env.OPENAI_MODEL || "gemini-3.6-flash";
        const response = await ai.chat.completions.create({
            model,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert resume writer. Enhance this job description so it becomes concise, impactful, and highlights measurable achievements. Return ONLY the improved text directly without bullet points, introductory remarks, quotes, or markdown formatting."
                },
                {
                    role: "user",
                    content: userContent
                }
            ]
        });

        const enhancedContent = response.choices[0]?.message?.content?.trim() || "";
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        console.error("Error in enhanceJobDescription:", error.message);
        return res.status(400).json({ message: error.message });
    }
};

// Controller for uploading and extracting a resume
// POST: /api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({ message: "No content provided" });
        }

        const systemPrompt = "You are an expert AI agent that extracts structured resume data into pure JSON format.";
        const userPrompt = `
Extract data from this resume:
"""
${resumeText}
"""

Provide data in valid JSON matching this exact JSON structure with realistic values extracted from the text (use empty strings or empty arrays if not present):
{
    "professional_summary": "Extracted professional summary here...",
    "skills": ["JavaScript", "React", "Node.js"],
    "personal_info": {
        "full_name": "Full Name",
        "profession": "Software Engineer",
        "email": "example@email.com",
        "phone": "+1234567890",
        "location": "City, Country",
        "linkedin": "https://linkedin.com/in/...",
        "website": "https://..."
    },
    "experience": [
        {
            "company": "Company Name",
            "position": "Job Title",
            "start_date": "YYYY-MM",
            "end_date": "YYYY-MM",
            "description": "Responsibilities and achievements",
            "is_current": false
        }
    ],
    "project": [
        {
            "name": "Project Name",
            "type": "Web Application",
            "description": "Brief description of the project",
            "link": ""
        }
    ],
    "education": [
        {
            "institution": "University or College Name",
            "degree": "Degree Title",
            "field": "Field of Study",
            "graduation_date": "YYYY",
            "gpa": ""
        }
    ]
}
`;

        const model = process.env.OPENAI_MODEL || "gemini-3.6-flash";
        const response = await ai.chat.completions.create({
            model,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
            ],
            response_format: { type: "json_object" },
        });

        const rawContent = response.choices[0]?.message?.content || "{}";
        const cleanedContent = rawContent.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
        const parsedData = JSON.parse(cleanedContent);

        const safeResumeData = {
            userId,
            title: title || "Uploaded Resume",
            professional_summary: typeof parsedData.professional_summary === "string" ? parsedData.professional_summary : "",
            skills: Array.isArray(parsedData.skills) ? parsedData.skills.filter(s => typeof s === "string") : [],
            personal_info: {
                image: "",
                full_name: parsedData.personal_info?.full_name || "",
                profession: parsedData.personal_info?.profession || "",
                email: parsedData.personal_info?.email || "",
                phone: parsedData.personal_info?.phone || "",
                location: parsedData.personal_info?.location || "",
                linkedin: parsedData.personal_info?.linkedin || "",
                website: parsedData.personal_info?.website || ""
            },
            experience: Array.isArray(parsedData.experience) ? parsedData.experience.map(exp => ({
                company: exp.company || "",
                position: exp.position || "",
                start_date: exp.start_date || "",
                end_date: exp.end_date || "",
                description: exp.description || "",
                is_current: Boolean(exp.is_current)
            })) : [],
            project: Array.isArray(parsedData.project) ? parsedData.project.map(p => ({
                name: p.name || "",
                type: p.type || "",
                description: p.description || "",
                link: p.link || ""
            })) : [],
            education: Array.isArray(parsedData.education) ? parsedData.education.map(edu => ({
                institution: edu.institution || "",
                degree: edu.degree || "",
                field: edu.field || "",
                graduation_date: edu.graduation_date || "",
                gpa: edu.gpa || ""
            })) : []
        };

        const newResume = await Resume.create(safeResumeData);
        return res.json({ resumeId: newResume._id });
    } catch (error) {
        console.error("Error in uploadResume:", error.message);
        return res.status(400).json({ message: error.message });
    }
};