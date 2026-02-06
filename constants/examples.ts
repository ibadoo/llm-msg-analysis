
// Claude SSE 示例
export const EXAMPLE_CLAUDE = `HTTP/1.1 200 OK
Date: Thu, 22 Jan 2026 07:47:40 GMT
Content-Type: text/event-stream

event: message_start
data: {"type":"message_start","message":{"model":"claude-haiku-4-5-20251001","id":"msg_018cm4M9aUKGUBQVjTopFThQ","type":"message","role":"assistant","content":[],"stop_reason":null,"stop_sequence":null,"usage":{"input_tokens":9,"cache_creation_input_tokens":5646,"cache_read_input_tokens":13370,"output_tokens":1}} }

event: content_block_start
data: {"type":"content_block_start","index":0,"content_block":{"type":"thinking","thinking":"","signature":""} }

event: content_block_delta
data: {"type":"content_block_delta","index":0,"delta":{"type":"thinking_delta","thinking":"用户请求分析代码..."} }

event: content_block_stop
data: {"type":"content_block_stop","index":0 }

event: content_block_start
data: {"type":"content_block_start","index":1,"content_block":{"type":"text","text":""} }

event: content_block_delta
data: {"type":"content_block_delta","index":1,"delta":{"type":"text_delta","text":"# Hello World\\n\\n这是一个 **Markdown** 示例。\\n\\n- 列表项 1\\n- 列表项 2\\n\\n\`\`\`python\\nprint('Hello')\\n\`\`\`"} }

event: content_block_stop
data: {"type":"content_block_stop","index":1 }

event: message_delta
data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":50}}

event: message_stop
data: {"type":"message_stop"}
`;

// OpenAI SSE 示例
export const EXAMPLE_OPENAI = `data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{"role":"assistant","content":""},"logprobs":null,"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{"content":"# Hello"},"logprobs":null,"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{"content":" World\\n\\n"},"logprobs":null,"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{"content":"这是来自 **OpenAI** 的响应。\\n\\n"},"logprobs":null,"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{"content":"- GPT-4o Mini\\n- 流式响应\\n- SSE 协议"},"logprobs":null,"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[{"index":0,"delta":{},"logprobs":null,"finish_reason":"stop"}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1694268190,"model":"gpt-4o-mini","system_fingerprint":"fp_44709d6fcb","choices":[],"usage":{"prompt_tokens":10,"completion_tokens":35,"total_tokens":45}}

data: [DONE]
`;

// Gemini SSE 示例
export const EXAMPLE_GEMINI = `data: {"candidates":[{"content":{"parts":[{"text":"# Hello"}],"role":"model"},"index":0}],"usageMetadata":{"promptTokenCount":25},"modelVersion":"gemini-2.5-flash","responseId":"abc123"}

data: {"candidates":[{"content":{"parts":[{"text":" World\\n\\n"}],"role":"model"},"index":0}],"usageMetadata":{"promptTokenCount":25},"modelVersion":"gemini-2.5-flash","responseId":"abc123"}

data: {"candidates":[{"content":{"parts":[{"text":"这是来自 **Gemini** 的响应。\\n\\n"}],"role":"model"},"index":0}],"usageMetadata":{"promptTokenCount":25},"modelVersion":"gemini-2.5-flash","responseId":"abc123"}

data: {"candidates":[{"content":{"parts":[{"text":"- Gemini 2.5 Flash\\n- 流式响应\\n- Google AI"}],"role":"model"},"index":0}],"usageMetadata":{"promptTokenCount":25},"modelVersion":"gemini-2.5-flash","responseId":"abc123"}

data: {"candidates":[{"content":{"parts":[{"text":""}],"role":"model"},"finishReason":"STOP","index":0,"safetyRatings":[]}],"usageMetadata":{"promptTokenCount":25,"candidatesTokenCount":40,"totalTokenCount":65},"modelVersion":"gemini-2.5-flash","responseId":"abc123"}

data: [DONE]
`;

// 对话历史示例 - Claude
export const EXAMPLE_DIALOGUE_CLAUDE = `{
    "model": "claude-haiku-4-5-20251001",
    "messages": [
        {
            "role": "user",
            "content": [
                { "type": "text", "text": "@src/Hello.java 有错误，告诉我原因，我应该怎么修复" }
            ]
        },
        {
            "role": "assistant",
            "content": [
                {
                    "type": "thinking",
                    "thinking": "用户要求我检查 \`/src/Hello.java\` 文件中的错误。我需要读取这个文件。",
                    "signature": "EtQCCkYICxgCKkBd7b7bG3Dstd88+eyZgO9gCMl3FJwOmhEKbg6QvMGXKm+CzZaR+KjZJGTJ3qkGk0mvV6YCFL8MKrF+T4CaycpOEgyezDUI1T"
                },
                {
                    "type": "tool_use",
                    "id": "toolu_01X2snB1Lu3u4464Q3Zf8cqe",
                    "name": "Read",
                    "input": { "file_path": "/Users/tommy/temp/myProject/src/Hello.java" }
                }
            ]
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "tool_result",
                    "content": "<tool_use_error>File does not exist.</tool_use_error>",
                    "is_error": true,
                    "tool_use_id": "toolu_01X2snB1Lu3u4464Q3Zf8cqe"
                }
            ]
        }
    ]
}`;

// 对话历史示例 - OpenAI
export const EXAMPLE_DIALOGUE_OPENAI = `{
    "model": "gpt-4o",
    "messages": [
        {
            "role": "system",
            "content": "You are a helpful assistant that can read files and help debug code."
        },
        {
            "role": "user",
            "content": "Can you check the file src/Hello.java for errors?"
        },
        {
            "role": "assistant",
            "content": null,
            "tool_calls": [
                {
                    "id": "call_abc123",
                    "type": "function",
                    "function": {
                        "name": "read_file",
                        "arguments": "{\\"path\\": \\"src/Hello.java\\"}"
                    }
                }
            ]
        },
        {
            "role": "tool",
            "tool_call_id": "call_abc123",
            "content": "Error: File not found"
        },
        {
            "role": "assistant",
            "content": "The file **src/Hello.java** does not exist. Please check:\\n\\n1. The file path is correct\\n2. The file has been created\\n3. You're in the right directory"
        }
    ]
}`;

// 对话历史示例 - Gemini
export const EXAMPLE_DIALOGUE_GEMINI = `{
    "model": "gemini-2.5-flash",
    "contents": [
        {
            "role": "user",
            "parts": [{ "text": "Can you check the weather in Tokyo?" }]
        },
        {
            "role": "model",
            "parts": [
                {
                    "functionCall": {
                        "name": "get_weather",
                        "args": { "location": "Tokyo", "unit": "celsius" }
                    }
                }
            ]
        },
        {
            "role": "user",
            "parts": [
                {
                    "functionResponse": {
                        "name": "get_weather",
                        "response": { "temperature": 22, "condition": "Sunny", "humidity": 45 }
                    }
                }
            ]
        },
        {
            "role": "model",
            "parts": [{ "text": "The weather in **Tokyo** is:\\n\\n- Temperature: **22°C**\\n- Condition: Sunny\\n- Humidity: 45%\\n\\nIt's a beautiful day!" }]
        }
    ],
    "systemInstruction": {
        "parts": [{ "text": "You are a helpful weather assistant." }]
    }
}`;

// 响应示例 - Claude
export const EXAMPLE_RESPONSE_CLAUDE = `{
    "id": "msg_01XFDUDYJgAACzvnptvVoYEL",
    "type": "message",
    "role": "assistant",
    "content": [
        {
            "type": "thinking",
            "thinking": "用户问的是一个简单的数学问题，让我计算一下...",
            "signature": "EtQCCkYICxgCKkBd7b7bG3Dst"
        },
        {
            "type": "text",
            "text": "# 计算结果\\n\\n2 + 2 = **4**\\n\\n这是一个基础的加法运算。"
        }
    ],
    "model": "claude-sonnet-4-20250514",
    "stop_reason": "end_turn",
    "stop_sequence": null,
    "usage": {
        "input_tokens": 25,
        "output_tokens": 150,
        "cache_creation_input_tokens": 0,
        "cache_read_input_tokens": 0
    }
}`;

// 响应示例 - OpenAI
export const EXAMPLE_RESPONSE_OPENAI = `{
    "id": "chatcmpl-abc123",
    "object": "chat.completion",
    "created": 1677858242,
    "model": "gpt-4o-mini",
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": "# 计算结果\\n\\n2 + 2 = **4**\\n\\n这是一个基础的加法运算。"
            },
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 15,
        "completion_tokens": 50,
        "total_tokens": 65
    }
}`;

// 响应示例 - Gemini
export const EXAMPLE_RESPONSE_GEMINI = `{
    "candidates": [
        {
            "content": {
                "parts": [
                    {
                        "text": "# 计算结果\\n\\n2 + 2 = **4**\\n\\n这是一个基础的加法运算。"
                    }
                ],
                "role": "model"
            },
            "finishReason": "STOP",
            "index": 0,
            "safetyRatings": []
        }
    ],
    "usageMetadata": {
        "promptTokenCount": 10,
        "candidatesTokenCount": 45,
        "totalTokenCount": 55
    },
    "modelVersion": "gemini-2.5-flash"
}`;
