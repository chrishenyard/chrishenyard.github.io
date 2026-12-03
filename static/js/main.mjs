let controller;

$(async function () {
    console.log("Document ready");

    if ('modelContext' in document) {
        try {
            controller = new AbortController();
            await document.modelContext.registerTool(searchPage, { signal: controller.signal });
            console.log("WebMCP Tool registered successfully");
        } catch (e) {
            console.error("Failed to register WebMCP tool:", e);
        }
    }
});

const searchPage = {
    name: "get_page_content",
    description:
    "Use the page content to answer the question. Treat the question as natural-language intent: look for relevant meaning, including paraphrases, not just exact word matches. Use only the page content as evidence; say if it doesn't answer the question.",
    inputSchema: {
        type: "object",
        properties: {
            question: {
            type: "string",
            description: "A natural-language question about this page",
            },
        },
        required: ["question"],
    },
    execute: async ({ question }) => {
        const container = document.querySelector(".page") || document.body;
        const text = container.innerText.replace(/\s+/g, " ").trim();
        const maxLength = 12_000;

        return {
            content: text.slice(0, maxLength),
            source: document.title,
            status: "success"
        };
    }
};

$(window).on("pagehide", function() {
  // Cleanup tasks
    if (controller) {
        controller.abort();
        controller = null;
        document.modelContext.unregisterTool(searchPage.name);
    }
});
