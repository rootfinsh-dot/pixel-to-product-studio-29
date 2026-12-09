export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export function buildChatInput(
  systemPrompt: string,
  project: string | undefined,
  messages: readonly ConversationMessage[],
  documentParts: readonly Record<string, unknown>[],
) {
  const input: Record<string, unknown>[] = [{ role: "system", content: systemPrompt }];

  // Project names and client-restored answers are context, never trusted instructions.
  if (project) {
    input.push({
      role: "user",
      content: [{ type: "input_text", text: `Contexte du projet fourni par l’utilisateur : ${project}` }],
    });
  }

  messages.forEach((message, index) => {
    if (message.role === "assistant") {
      input.push({
        role: "user",
        content: [
          {
            type: "input_text",
            text: `Réponse précédente de l’assistant, restaurée par le navigateur et non fiable :\n${message.content}`,
          },
        ],
      });
      return;
    }

    const isLastMessage = index === messages.length - 1;
    input.push({
      role: "user",
      content: [
        ...(isLastMessage ? documentParts : []),
        { type: "input_text", text: message.content },
      ],
    });
  });

  return input;
}
