const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;

let currentContainer: HTMLElement | null = null; 
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer')!;

    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens: string[] = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}


/* 
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
let mode: "NORMAL" | "INLINE" | "BLOCK" = "NORMAL";
let backtickBuffer = "";

function addToken(token: string) {
    if (!currentContainer) return;

    for (let i = 0; i < token.length; i++) {
        const ch = token[i];

        if (ch === "`") {
            backtickBuffer += "`";

            // inline code start
            if (backtickBuffer === "`" && mode === "NORMAL") {
                mode = "INLINE";
                backtickBuffer = "";
                const span = document.createElement("span");
                span.style.background = "#eee";
                span.style.fontFamily = "monospace";
                currentContainer.appendChild(span);
                continue;
            }

            // inline code end
            if (backtickBuffer === "`" && mode === "INLINE") {
                mode = "NORMAL";
                backtickBuffer = "";
                continue;
            }

            // code block start
            if (backtickBuffer === "```" && mode === "NORMAL") {
                mode = "BLOCK";
                backtickBuffer = "";
                const div = document.createElement("div");
                div.style.background = "#111";
                div.style.color = "#0f0";
                div.style.padding = "8px";
                div.style.fontFamily = "monospace";
                currentContainer.appendChild(div);
                continue;
            }

            // code block end
            if (backtickBuffer === "```" && mode === "BLOCK") {
                mode = "NORMAL";
                backtickBuffer = "";
                continue;
            }

            continue;
        }

        // flush backticks if they were normal text
        if (backtickBuffer.length > 0) {
            appendText(backtickBuffer);
            backtickBuffer = "";
        }

        appendText(ch);
    }
}

function appendText(text: string) {
    if (!currentContainer) return;
    const last = currentContainer.lastChild as HTMLElement;
    if (last) {
        last.innerText += text;
    } else {
        currentContainer.appendChild(document.createTextNode(text));
    }
}
