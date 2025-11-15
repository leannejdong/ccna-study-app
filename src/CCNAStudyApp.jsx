import React, { useState, useCallback } from 'react';
import { Search, Loader, Code, BookOpen, HelpCircle, GraduationCap, Link } from 'lucide-react';

// --- API Configuration ---
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent";
const API_KEY = ""; // Placeholder for Canvas environment

// --- CCNA Exam Domains (for the dropdown) ---
const ccnaDomains = [
    { value: '', label: 'Select Exam Domain (e.g., 200-301)' },
    { value: 'Network Fundamentals', label: '1.0 Network Fundamentals (20%)' },
    { value: 'Network Access', label: '2.0 Network Access (20%)' },
    { value: 'IP Connectivity', label: '3.0 IP Connectivity (25%)' },
    { value: 'IP Services', label: '4.0 IP Services (10%)' },
    { value: 'Security Fundamentals', label: '5.0 Security Fundamentals (15%)' },
    { value: 'Automation and Programmability', label: '6.0 Automation & Programmability (10%)' },
];

// --- Structured Response Schema ---
// Define the expected JSON structure for the generated study material
const responseSchema = {
    type: "OBJECT",
    properties: {
        title: { "type": "STRING", "description": "The specific CCNA topic name." },
        keyConcepts: { "type": "ARRAY", "items": { "type": "STRING" }, "description": "3-5 essential, exam-focused bullet points for the topic." },
        explanation: { "type": "STRING", "description": "A concise explanation of the topic, written to meet exam objectives." },
        practiceQuestion: { "type": "STRING", "description": "A multiple-choice or short-answer practice question directly related to the CCNA exam format." },
        practiceAnswer: { "type": "STRING", "description": "The correct answer to the practice question." }
    },
    propertyOrdering: ["title", "keyConcepts", "explanation", "practiceQuestion", "practiceAnswer"]
};

// --- Initial State and Types ---
const initialContent = {
    title: "CCNA Exam Target Mode Activated!",
    keyConcepts: [
        "Use the dropdown to select a major CCNA exam domain.",
        "Enter a specific topic within that domain (e.g., 'STP election process').",
        "The generated content is optimized for the 200-301 certification exam."
    ],
    explanation: "This version is tailored to help you focus on the official Cisco exam blueprint. By selecting a domain and providing a topic, you'll receive exam-relevant notes and practice questions. Start your revision now!",
    practiceQuestion: "What is your next CCNA topic?",
    practiceAnswer: "Select a domain and enter a topic!"
};

const MAX_RETRIES = 3;
const BASE_DELAY = 1000; // 1 second

// --- Utility Components ---

// NEW NetAcadModules component to display the three specific course links
const NetAcadModules = () => {
    const modules = [
        { name: "1. Intro to Networks", url: "https://www.netacad.com/launch?id=f21e898c-77ad-4b76-bfff-b200da37cee5" },
        { name: "2. Switching, Routing, and Wireless Essentials", url: "https://www.netacad.com/launch?id=88ecd0de-7288-47b1-8a65-2f6fc6c10594&tab=curriculum&view=b1e6de4d-b3dc-5291-9949-50962b4851d6" },
        { name: "3. Enterprise Networking, Security, and Automation", url: "https://www.netacad.com/launch?id=98078591-fb25-4ca3-a5cc-686163c2ebdd&tab=curriculum&view=a7a495e6-98ff-53c1-a975-e4d63b61e352" }
    ];

    return (
        <div className="bg-white p-4 rounded-xl shadow-lg mb-6 border border-indigo-200">
            <h3 className="text-lg font-bold text-indigo-700 mb-3 flex items-center">
                <Link className="w-5 h-5 mr-2" />
                Quick Links to NetAcad Modules
            </h3>
            <ul className="space-y-3">
                {modules.map((module, index) => (
                    <li key={index}>
                        <a
                            href={module.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-sm text-indigo-600 hover:text-indigo-800 underline transition duration-150 ease-in-out truncate font-medium"
                        >
                            {module.name}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};


const LoadingIndicator = () => (
    <div className="flex items-center justify-center p-6 text-indigo-500">
        <Loader className="w-8 h-8 animate-spin mr-3" />
        <span className="text-lg font-medium">Generating your exam study material...</span>
    </div>
);

const SourceAttribution = ({ sources }) => {
    if (!sources || sources.length === 0) return null;
    return (
        <div className="p-4 mt-6 bg-gray-50 border-t border-gray-200 rounded-b-xl text-xs text-gray-600">
            <h4 className="font-semibold mb-2 flex items-center">
                <Search className="w-3 h-3 mr-1" />
                Sources (Grounding):
            </h4>
            <ul className="list-disc list-inside space-y-1">
                {sources.map((source, index) => (
                    <li key={index} className="truncate">
                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline">
                            {source.title || source.uri}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const CardSection = ({ title, icon, children }) => (
    <div className="mb-6 p-4 bg-white rounded-xl shadow-lg border border-gray-100">
        <h3 className="text-xl font-bold mb-3 text-indigo-700 flex items-center">
            {icon}
            {title}
        </h3>
        {children}
    </div>
);

// --- Main App Component ---

const App = () => {
    const [domain, setDomain] = useState('');
    const [topic, setTopic] = useState('');
    const [studyContent, setStudyContent] = useState(initialContent);
    const [sources, setSources] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);

    const generateContent = useCallback(async (selectedDomain, query, retries = 0) => {
        setIsLoading(true);
        setError(null);
        setSources([]);
        setShowAnswer(false);

        const fullQuery = `CCNA Exam Topic: ${selectedDomain} - ${query}`;
        const systemPrompt = `You are a world-class Cisco CCNA 200-301 exam preparation tutor. Your goal is to provide concise, accurate, and up-to-date information that is laser-focused on the official exam objectives for the domain: "${selectedDomain}". Your response MUST be a valid JSON object matching the provided schema, and the content MUST be grounded in web search results.`;

        const payload = {
            contents: [{ parts: [{ text: fullQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        };

        const apiUrlWithKey = `${API_URL}?key=${API_KEY}`;

        try {
            const response = await fetch(apiUrlWithKey, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            const candidate = result.candidates?.[0];

            if (!candidate) {
                throw new Error("API response was empty or malformed.");
            }

            // 1. Extract Generated JSON Text
            const jsonText = candidate.content?.parts?.[0]?.text;
            let parsedContent;
            try {
                parsedContent = JSON.parse(jsonText);
            } catch (e) {
                // If parsing fails, retry the generation
                if (retries < MAX_RETRIES) {
                    const delay = BASE_DELAY * Math.pow(2, retries);
                    console.warn(`JSON parsing failed (Retry ${retries + 1} of ${MAX_RETRIES}). Retrying in ${delay}ms.`, e);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    return generateContent(selectedDomain, query, retries + 1);
                }
                throw new Error("Failed to parse the structured response after multiple attempts.");
            }

            setStudyContent(parsedContent);

            // 2. Extract Grounding Sources
            let extractedSources = [];
            const groundingMetadata = candidate.groundingMetadata;
            if (groundingMetadata && groundingMetadata.groundingAttributions) {
                extractedSources = groundingMetadata.groundingAttributions
                    .map(attribution => ({
                        uri: attribution.web?.uri,
                        title: attribution.web?.title,
                    }))
                    .filter(source => source.uri);
            }
            setSources(extractedSources);

        } catch (e) {
            console.error("Fetch error:", e);
            setError(`Could not generate content. Please check the domain and topic, and try again. (${e.message})`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!domain) {
            setError("Please select a CCNA Exam Domain first.");
            return;
        }
        if (topic.trim() && !isLoading) {
            generateContent(domain, topic.trim());
        } else if (!topic.trim()) {
            setError("Please enter a specific topic to study.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 font-['Inter']">
            {/* Header and Title */}
            <div className="text-center mb-6 pt-4">
                <h1 className="text-3xl font-extrabold text-indigo-800 tracking-tight">
                    CCNA Exam Prep
                </h1>
                <p className="text-md text-gray-500 mt-3 flex justify-center items-center">
                    Syllabus-Targeted Study Material
                </p>
            </div>
            
            {/* NetAcad Quick Links */}
            <NetAcadModules />

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="mb-8 sticky top-0 bg-gray-100 z-10 py-3 rounded-xl shadow-lg -mx-4 px-4">
                <div className="space-y-3">
                    {/* Domain Selector */}
                    <select
                        value={domain}
                        onChange={(e) => { setDomain(e.target.value); setError(null); }}
                        className="w-full p-3 border border-gray-300 bg-white rounded-xl text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out shadow-sm"
                        disabled={isLoading}
                    >
                        {ccnaDomains.map(d => (
                            <option key={d.value} value={d.value}>
                                {d.label}
                            </option>
                        ))}
                    </select>

                    {/* Topic Input */}
                    <div className="flex shadow-sm rounded-xl overflow-hidden">
                        <input
                            id="ccna-topic"
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Enter specific topic (e.g., 'HSRP states', 'ACL standard vs extended')"
                            className="flex-grow p-3 border-none focus:ring-2 focus:ring-indigo-500 transition duration-150 ease-in-out text-gray-800 rounded-l-xl focus:outline-none"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            className={`px-4 py-3 text-white font-semibold rounded-r-xl transition duration-300 ease-in-out flex items-center justify-center
                                ${isLoading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'}`}
                            disabled={isLoading || !domain || !topic.trim()}
                        >
                            {isLoading ? <Loader className="w-5 h-5 animate-spin" /> : <GraduationCap className="w-5 h-5 mr-2 sm:mr-0" />}
                            <span className="hidden sm:inline ml-2">Revise</span>
                        </button>
                    </div>
                </div>
            </form>

            {/* Error Display */}
            {error && (
                <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-xl border border-red-300" role="alert">
                    {error}
                </div>
            )}

            {/* Content Display */}
            <div className="max-w-xl mx-auto">
                {isLoading ? (
                    <LoadingIndicator />
                ) : (
                    <div className="pb-8">
                        {/* Title */}
                        <h2 className="text-3xl font-bold text-center mb-6 p-4 bg-white rounded-xl shadow-lg text-indigo-800 border-b-4 border-indigo-500">
                            {studyContent.title}
                        </h2>

                        {/* Key Concepts */}
                        <CardSection title="Key Exam Points" icon={<Code className="w-5 h-5 mr-2" />}>
                            <ul className="space-y-2 text-gray-700 list-disc list-inside">
                                {studyContent.keyConcepts?.map((concept, index) => (
                                    <li key={index}>{concept}</li>
                                ))}
                            </ul>
                        </CardSection>

                        {/* Explanation */}
                        <CardSection title="Detailed Exam Objective Explanation" icon={<BookOpen className="w-5 h-5 mr-2" />}>
                            <p className="text-gray-700 leading-relaxed">
                                {studyContent.explanation}
                            </p>
                        </CardSection>

                        {/* Practice Question */}
                        <CardSection title="Practice Question" icon={<HelpCircle className="w-5 h-5 mr-2" />}>
                            <p className="text-gray-800 font-medium mb-3">
                                {studyContent.practiceQuestion}
                            </p>

                            <button
                                onClick={() => setShowAnswer(!showAnswer)}
                                className="w-full text-center py-2 px-4 rounded-xl text-sm font-semibold transition duration-200 ease-in-out
                                           bg-green-600 hover:bg-green-700 text-white shadow-md focus:ring-4 focus:ring-green-300 active:bg-green-800"
                            >
                                {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
                            </button>

                            <div className={`mt-3 p-4 bg-green-50 border-l-4 border-green-400 rounded-xl transition-all duration-300 ease-in-out ${showAnswer ? 'block opacity-100' : 'hidden opacity-0'}`}>
                                <p className="font-bold text-green-800">Answer:</p>
                                <p className="text-green-700">{studyContent.practiceAnswer}</p>
                            </div>
                        </CardSection>

                        {/* Sources */}
                        <SourceAttribution sources={sources} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
