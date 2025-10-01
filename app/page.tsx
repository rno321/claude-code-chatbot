import ChatInterface from "@/components/ChatInterface";

export default function Home() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
            <div className="w-full max-w-6xl">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                        Prefect Workflow Generator
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300">
                        Describe your automation workflow and we'll build it for you
                    </p>
                </div>
                <ChatInterface />
            </div>
        </main>
    );
}

