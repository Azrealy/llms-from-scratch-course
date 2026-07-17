(function () {
  "use strict";

  const code = (label, source, output) => ({ label, source, output });
  const passport = (input, operation, output) => ({ input, operation, output });

  window.LLM_COURSE = {
    title: "LLMs from Scratch",
    subtitle: "A guided path from raw text to an instruction-following model",
    chapters: [
      {
        id: 1,
        slug: "ch01",
        url: "course/ch01.html",
        title: "Understanding Large Language Models",
        shortTitle: "The complete machine",
        promise: "See the full learning system before writing its individual parts.",
        description: "Build a durable mental model of next-token prediction, transformers, pretraining, finetuning, and inference.",
        lab: "lifecycle",
        notebook: null,
        duration: "35–50 min",
        prerequisites: ["Python vocabulary", "Basic neural-network intuition"],
        outcomes: [
          "Explain what an LLM actually predicts",
          "Separate pretraining, finetuning, and inference",
          "Read the rest of the repository as one connected build"
        ],
        lessons: [
          {
            number: "1.1",
            title: "The model has one job",
            intuition: "An LLM is not a database of sentences. It is a machine that receives tokens and assigns a score to every possible next token.",
            body: [
              "The interface looks conversational, but the training target is deliberately small: predict what comes next. Repeating that task over enormous text corpora forces the model to compress grammar, facts, style, and common reasoning patterns into its weights.",
              "Generation is the same prediction loop used repeatedly. Choose a next token, append it to the context, and ask again."
            ],
            keyPoints: [
              "Input: a sequence of token IDs",
              "Output: one score per vocabulary token",
              "Generation: append one chosen token and repeat"
            ],
            passport: passport("tokens [batch, sequence]", "transformer forward pass", "logits [batch, sequence, vocabulary]")
          },
          {
            number: "1.2",
            title: "The three phases of an LLM",
            intuition: "Pretraining creates general language ability. Finetuning redirects that ability. Inference uses the resulting behavior without changing weights.",
            body: [
              "During pretraining, labels come free from the text itself: each next token is the target. During finetuning, curated examples teach a narrower behavior such as classification or instruction following.",
              "Inference is read-only. The model processes a prompt and generates tokens, but gradient calculation and weight updates are disabled."
            ],
            keyPoints: [
              "Pretraining: broad capability from unlabeled text",
              "Finetuning: task behavior from labeled examples",
              "Inference: use the weights without updating them"
            ],
            passport: passport("text corpus or task examples", "optimize weights", "base model or specialized model")
          },
          {
            number: "1.3",
            title: "Why transformers changed sequence modeling",
            intuition: "Attention gives every token a content-dependent way to collect information from other visible tokens.",
            body: [
              "Older recurrent models pass information step by step. That path becomes long and difficult to optimize. A transformer lets tokens compare themselves directly with the context through attention.",
              "The comparison is parallel during training, which is one reason transformer models scale effectively on modern hardware."
            ],
            keyPoints: [
              "Attention creates direct token-to-token paths",
              "Causal masking prevents looking at future targets",
              "Parallel training makes large-scale optimization practical"
            ],
            passport: passport("token vectors", "attention + feed-forward blocks", "context-aware token vectors")
          },
          {
            number: "1.4",
            title: "What lives inside a transformer block",
            intuition: "A block alternates between communication and private computation.",
            body: [
              "Self-attention is communication: each token gathers information from other tokens. The feed-forward network is private computation: the same small neural network transforms each token position independently.",
              "Layer normalization stabilizes the signal, while shortcut connections preserve an easy route for information and gradients."
            ],
            keyPoints: [
              "Attention mixes information across positions",
              "Feed-forward layers transform features per position",
              "Normalization and shortcuts keep deep stacks trainable"
            ],
            passport: passport("[batch, tokens, embedding]", "attention → shortcut → FFN → shortcut", "same shape, richer context")
          },
          {
            number: "1.5",
            title: "Parameters are learned behavior",
            intuition: "The architecture defines where computation can happen. The parameter values determine what behavior that computation produces.",
            body: [
              "Embeddings, attention projections, feed-forward matrices, and output weights all begin as numbers with little useful structure. Optimization changes them so correct next tokens receive higher scores.",
              "A 124-million-parameter GPT-2 configuration is large enough to expose the real architecture while remaining understandable as ordinary PyTorch modules."
            ],
            keyPoints: [
              "Architecture is the recipe",
              "Parameters are the learned numbers in that recipe",
              "Loss tells the optimizer how those numbers should move"
            ],
            passport: passport("random parameters", "gradient-based optimization", "parameters encoding language patterns")
          },
          {
            number: "1.6",
            title: "The course dependency map",
            intuition: "Every later chapter consumes an object built by an earlier chapter. Skipping foundations makes the code look magical.",
            body: [
              "Chapter 2 creates token batches. Chapter 3 turns those token representations into contextual representations. Chapter 4 assembles the complete GPT architecture. Chapter 5 teaches it language.",
              "Chapters 6 and 7 reuse the pretrained model and change the training objective, first for classification and then for instruction following."
            ],
            keyPoints: [
              "Text pipeline → attention → architecture",
              "Architecture → pretraining",
              "Pretrained model → classification or instruction behavior"
            ],
            passport: passport("raw text", "chapters 2 through 7", "working instruction-following GPT")
          }
        ],
        quiz: [
          {
            question: "What does the GPT output layer produce at each token position?",
            choices: ["A completed sentence", "A score for every vocabulary token", "A single confidence number"],
            answer: 1,
            explanation: "The output is a vocabulary-sized logit vector. Decoding turns that vector into a chosen next token."
          },
          {
            question: "Which phase changes model weights using broad unlabeled text?",
            choices: ["Inference", "Pretraining", "Tokenization"],
            answer: 1,
            explanation: "Pretraining learns general language patterns through repeated next-token prediction."
          },
          {
            question: "What is the communication step inside a transformer block?",
            choices: ["Self-attention", "The optimizer", "Token decoding"],
            answer: 0,
            explanation: "Self-attention lets each token gather a weighted mixture of information from visible tokens."
          }
        ]
      },
      {
        id: 2,
        slug: "ch02",
        url: "course/ch02.html",
        title: "Working with Text Data",
        shortTitle: "Text becomes tensors",
        promise: "Turn ordinary text into the training pairs and vector representations a GPT model can process.",
        description: "Tokenization, token IDs, special tokens, BPE, sliding windows, token embeddings, and position embeddings.",
        lab: "tokenizer",
        notebook: "../ch02/01_main-chapter-code/ch02.ipynb",
        duration: "90–120 min",
        prerequisites: ["Chapter 1", "Python lists and dictionaries", "Basic PyTorch tensors"],
        outcomes: [
          "Explain why tokenization is a design choice",
          "Build next-token input and target pairs",
          "Track shapes from token IDs to input embeddings"
        ],
        lessons: [
          {
            number: "2.1",
            title: "Understanding word embeddings",
            intuition: "An embedding layer is a learned lookup table: a token ID selects one row of numbers.",
            body: [
              "Neural networks operate on continuous values, not words. An embedding maps each discrete vocabulary item to a vector whose coordinates are learned during training.",
              "Nearby or similarly used tokens can develop useful geometric relationships, but those relationships are learned from the prediction objective rather than manually specified."
            ],
            keyPoints: [
              "Vocabulary size determines the number of rows",
              "Embedding dimension determines features per token",
              "Lookup preserves token identity while enabling neural computation"
            ],
            passport: passport("token ID [batch, tokens]", "embedding lookup", "vectors [batch, tokens, embedding]")
          },
          {
            number: "2.2",
            title: "Tokenizing text",
            intuition: "Tokenization chooses the reusable pieces from which every prompt and response will be assembled.",
            body: [
              "A simple tokenizer can split on whitespace and punctuation. This makes the mechanism visible, but it creates problems for unseen words and a very large vocabulary.",
              "The notebook starts with regular-expression splitting so you can inspect every boundary before adopting a production BPE tokenizer."
            ],
            keyPoints: [
              "Characters are flexible but produce long sequences",
              "Words are intuitive but fail on unseen forms",
              "Subwords balance vocabulary size and sequence length"
            ],
            passport: passport("raw string", "split into reusable units", "ordered token strings"),
            code: code(
              "ch02.ipynb · punctuation-aware splitting",
              String.raw`import re

text = "Hello, world. Is this-- a test?"
tokens = re.split(r'([,.:;?_!"()\']|--|\s)', text)
tokens = [item.strip() for item in tokens if item.strip()]

print(tokens)`,
              ["['Hello', ',', 'world', '.', 'Is', 'this', '--', 'a', 'test', '?']"]
            )
          },
          {
            number: "2.3",
            title: "Converting tokens into token IDs",
            intuition: "The vocabulary is a two-way dictionary: token to integer for the model, integer back to token for us.",
            body: [
              "Sorting the unique tokens gives the simple tokenizer a stable vocabulary. Encoding replaces each token with its integer address; decoding reverses the process.",
              "The token IDs do not contain semantic distance. ID 100 is not inherently closer to ID 101 than to ID 40. Meaning enters through learned embeddings."
            ],
            keyPoints: [
              "Encoder: token string → integer ID",
              "Decoder: integer ID → token string",
              "IDs are addresses, not scalar features"
            ],
            passport: passport("token strings", "vocabulary lookup", "integer sequence"),
            code: code(
              "ch02.ipynb · simple vocabulary",
              String.raw`all_words = sorted(set(preprocessed))
vocab = {token: integer for integer, token in enumerate(all_words)}

print("Vocabulary size:", len(vocab))
print("Gisburn ID:", vocab["Gisburn"])`,
              ["Vocabulary size: 1130", "Gisburn ID: 38"]
            )
          },
          {
            number: "2.4",
            title: "Adding special context tokens",
            intuition: "Special tokens communicate structure that ordinary words cannot express.",
            body: [
              "The simple tokenizer adds an unknown token for vocabulary misses and an end-of-text token for boundaries between unrelated documents.",
              "Special tokens become ordinary vocabulary entries from the model's perspective. Their behavior comes from how they appear in training examples."
            ],
            keyPoints: [
              "<|unk|> represents a token the vocabulary cannot encode",
              "<|endoftext|> marks a document or sequence boundary",
              "Special tokens need explicit permission in some tokenizers"
            ],
            passport: passport("tokens plus structural boundaries", "special-token encoding", "IDs including reserved vocabulary entries")
          },
          {
            number: "2.5",
            title: "Byte pair encoding",
            intuition: "BPE learns common character combinations, so common words stay short and rare words can still be assembled.",
            body: [
              "GPT-2 uses a vocabulary of 50,257 entries. Frequent words or fragments receive compact tokens, while unfamiliar text breaks into smaller pieces instead of becoming unknown.",
              "This gives a practical compromise: fewer tokens than character-level encoding and better coverage than word-level encoding."
            ],
            keyPoints: [
              "No ordinary word needs an unknown token",
              "Common byte sequences merge into larger units",
              "Whitespace can be part of a token"
            ],
            passport: passport("Unicode text", "GPT-2 BPE encoding", "IDs in a 50,257-token vocabulary"),
            code: code(
              "ch02.ipynb · GPT-2 tokenizer",
              String.raw`import tiktoken

tokenizer = tiktoken.get_encoding("gpt2")
text = "Hello, do you like tea?"
ids = tokenizer.encode(text)

print(ids)
print(tokenizer.decode(ids))`,
              ["[15496, 11, 466, 345, 588, 8887, 30]", "Hello, do you like tea?"]
            )
          },
          {
            number: "2.6",
            title: "Data sampling with a sliding window",
            intuition: "Every training row is the same token sequence shifted by one position.",
            body: [
              "Given input tokens x[0:n], the targets are x[1:n+1]. Each position therefore learns to predict the token immediately to its right.",
              "The stride controls overlap between windows. Smaller strides create more examples and more repetition; larger strides cover the corpus with less overlap."
            ],
            keyPoints: [
              "Input and target shapes match",
              "Targets are inputs shifted left by one token",
              "Context length sets the maximum visible history"
            ],
            passport: passport("one long token stream", "window + one-token shift", "input/target batches [batch, context]"),
            code: code(
              "ch02.ipynb · one training pair",
              String.raw`context_size = 4
x = enc_sample[:context_size]
y = enc_sample[1:context_size + 1]

print("x:", x)
print("y:", y)`,
              ["x: [290, 4920, 2241, 287]", "y: [4920, 2241, 287, 257]"]
            )
          },
          {
            number: "2.7",
            title: "Creating token embeddings",
            intuition: "Embedding lookup replaces each scalar ID with a learned feature vector.",
            body: [
              "PyTorch's Embedding module stores a matrix shaped vocabulary size by embedding dimension. Indexing four token IDs returns four rows.",
              "During training, gradients update only the rows involved in the current batch, though the complete table is part of the model parameters."
            ],
            keyPoints: [
              "Input IDs are integer tensors",
              "Output adds an embedding dimension",
              "The lookup table is trainable"
            ],
            passport: passport("[8, 4] token IDs", "Embedding(50257, 256)", "[8, 4, 256] token embeddings"),
            code: code(
              "ch02.ipynb · batch embedding shape",
              String.raw`token_embedding_layer = torch.nn.Embedding(vocab_size, output_dim)
token_embeddings = token_embedding_layer(inputs)

print(token_embeddings.shape)`,
              ["torch.Size([8, 4, 256])"]
            )
          },
          {
            number: "2.8",
            title: "Encoding word positions",
            intuition: "Token embeddings say what a token is. Position embeddings say where it appears.",
            body: [
              "Self-attention does not otherwise contain an inherent left-to-right position signal. Adding a learned position vector makes identical tokens at different positions distinguishable.",
              "Token and position embeddings have the same final dimension, so addition preserves the shape expected by the transformer."
            ],
            keyPoints: [
              "Position IDs run from 0 to context length minus one",
              "Token and position vectors are added elementwise",
              "The final input shape remains [batch, tokens, embedding]"
            ],
            passport: passport("token vectors + position vectors", "elementwise addition", "[8, 4, 256] input embeddings"),
            code: code(
              "ch02.ipynb · final input embeddings",
              String.raw`pos_embeddings = pos_embedding_layer(torch.arange(max_length))
input_embeddings = token_embeddings + pos_embeddings

print(pos_embeddings.shape)
print(input_embeddings.shape)`,
              ["torch.Size([4, 256])", "torch.Size([8, 4, 256])"]
            )
          }
        ],
        quiz: [
          {
            question: "What information does a token ID such as 6109 contain by itself?",
            choices: ["A semantic vector", "Only an address in the vocabulary", "The token's probability"],
            answer: 1,
            explanation: "Semantic features come from the embedding row selected by the ID."
          },
          {
            question: "Why are targets shifted by one token?",
            choices: ["To reduce memory", "To teach next-token prediction at every position", "To remove punctuation"],
            answer: 1,
            explanation: "Each input prefix is paired with the token that follows it."
          },
          {
            question: "Why can token and position embeddings be added?",
            choices: ["They have the same shape", "They use the same IDs", "They are both probabilities"],
            answer: 0,
            explanation: "Both end in the embedding dimension, so elementwise addition preserves the tensor shape."
          }
        ]
      },
      {
        id: 3,
        slug: "ch03",
        url: "course/ch03.html",
        title: "Coding Attention Mechanisms",
        shortTitle: "Tokens exchange context",
        promise: "Build self-attention from dot products, then make it trainable, causal, and multi-headed.",
        description: "Long-range dependencies, attention scores, Q/K/V projections, causal masks, dropout, and multi-head attention.",
        lab: "attention",
        notebook: "../ch03/01_main-chapter-code/ch03.ipynb",
        duration: "120–160 min",
        prerequisites: ["Chapters 1–2", "Matrix multiplication", "Softmax"],
        outcomes: [
          "Calculate a context vector by hand",
          "Explain the roles of queries, keys, and values",
          "Track the shapes inside causal multi-head attention"
        ],
        lessons: [
          {
            number: "3.1",
            title: "The problem with modeling long sequences",
            intuition: "If information must travel through every earlier token one step at a time, long-distance dependencies become fragile.",
            body: [
              "Recurrent networks compress the entire past into a changing hidden state. Important details can weaken over long paths, and sequential computation limits parallelism.",
              "Attention creates shorter, content-dependent routes: a token can directly gather from any visible earlier token."
            ],
            keyPoints: [
              "Long paths make distant information difficult to preserve",
              "Sequential recurrence limits training parallelism",
              "Attention creates direct weighted connections"
            ],
            passport: passport("sequence of token vectors", "content-based lookup", "context-enriched vectors")
          },
          {
            number: "3.2",
            title: "Capturing dependencies with attention",
            intuition: "Attention answers one question: how much should this token borrow from each visible token?",
            body: [
              "A similarity score is computed between the current query token and every candidate token. Softmax normalizes those scores into weights that sum to one.",
              "The context vector is the weighted sum of value vectors. Stronger matches contribute more information."
            ],
            keyPoints: [
              "Scores express compatibility",
              "Softmax converts scores into a distribution",
              "Weighted values produce the context vector"
            ],
            passport: passport("query + candidate vectors", "score → softmax → weighted sum", "one context vector")
          },
          {
            number: "3.3",
            title: "Simple self-attention without trainable weights",
            intuition: "Before learning projections, use the input vectors themselves as queries, keys, and values.",
            body: [
              "The notebook selects the second input token as a query, computes dot products with all six inputs, and applies softmax.",
              "Multiplying each input by its attention weight and summing gives a new vector containing information from the whole sequence."
            ],
            keyPoints: [
              "Dot product gives one scalar score per candidate",
              "Attention weights sum to one",
              "The context vector keeps the input feature dimension"
            ],
            passport: passport("6 vectors × 3 features", "dot products + softmax", "context vector [3]"),
            code: code(
              "ch03.ipynb · one context vector",
              String.raw`query = inputs[1]
attn_scores = torch.empty(inputs.shape[0])

for i, x_i in enumerate(inputs):
    attn_scores[i] = torch.dot(x_i, query)

attn_weights = torch.softmax(attn_scores, dim=0)
context_vec = attn_weights @ inputs

print(attn_weights)
print(context_vec)`,
              [
                "tensor([0.1385, 0.2379, 0.2333, 0.1240, 0.1082, 0.1581])",
                "tensor([0.4419, 0.6515, 0.5683])"
              ]
            )
          },
          {
            number: "3.4",
            title: "Trainable self-attention with Q, K, and V",
            intuition: "Queries learn what a token is looking for, keys learn what each token offers, and values learn what information should be transferred.",
            body: [
              "Three learned matrices project the same input into query, key, and value spaces. Training can therefore shape matching separately from transferred content.",
              "Dividing scores by the square root of the key dimension keeps large dot products from making softmax too sharp."
            ],
            keyPoints: [
              "Q, K, and V come from separate linear projections",
              "QKᵀ produces all pairwise scores",
              "Scale by √dₖ before softmax"
            ],
            passport: passport("x [tokens, d_in]", "xWq, xWk, xWv", "context [tokens, d_out]"),
            code: code(
              "ch03.ipynb · scaled dot-product attention",
              String.raw`queries = inputs @ W_query
keys = inputs @ W_key
values = inputs @ W_value

scores = queries @ keys.T
weights = torch.softmax(scores / keys.shape[-1]**0.5, dim=-1)
context = weights @ values

print(context.shape)`,
              ["torch.Size([6, 2])"]
            )
          },
          {
            number: "3.5",
            title: "Hiding future words with causal attention",
            intuition: "During next-token training, allowing a token to read later targets would be giving it the answer sheet.",
            body: [
              "A triangular mask marks every future position. Replacing those scores with negative infinity makes their softmax probability exactly zero.",
              "Dropout then removes some remaining attention links during training, encouraging the model not to depend on one route."
            ],
            keyPoints: [
              "Position i may attend only to positions ≤ i",
              "Mask scores before softmax",
              "Dropout is active during training and disabled for evaluation"
            ],
            passport: passport("score matrix [tokens, tokens]", "upper triangle → -∞ → softmax", "lower-triangular attention weights"),
            code: code(
              "ch03.ipynb · causal mask",
              String.raw`mask = torch.triu(
    torch.ones(context_length, context_length),
    diagonal=1
)
masked_scores = attn_scores.masked_fill(mask.bool(), -torch.inf)
attn_weights = torch.softmax(masked_scores / d_k**0.5, dim=-1)

print(attn_weights)`,
              [
                "tensor([[1.0000, 0.0000, 0.0000, ...],",
                "        [0.5517, 0.4483, 0.0000, ...],",
                "        [0.3800, 0.3097, 0.3103, ...]])"
              ]
            )
          },
          {
            number: "3.6",
            title: "Extending attention to multiple heads",
            intuition: "One attention map is one way of relating tokens. Multiple heads learn several relation spaces in parallel.",
            body: [
              "The embedding dimension is split across heads. Each head computes its own attention weights and context vectors, then the results are concatenated.",
              "The efficient implementation performs all projections in large batched matrices and reshapes into a head dimension."
            ],
            keyPoints: [
              "Embedding dimension must divide evenly across heads",
              "Each head has shape [batch, heads, tokens, head_dim]",
              "Concatenation restores the full embedding dimension"
            ],
            passport: passport("[batch, tokens, d_out]", "split heads → attention → concatenate", "[batch, tokens, d_out]"),
            code: code(
              "ch03.ipynb · multi-head output",
              String.raw`mha = MultiHeadAttention(
    d_in=3,
    d_out=2,
    context_length=6,
    dropout=0.0,
    num_heads=2,
)

context_vecs = mha(batch)
print(context_vecs.shape)`,
              ["torch.Size([2, 6, 2])"]
            )
          }
        ],
        quiz: [
          {
            question: "What must attention weights sum to for each query row?",
            choices: ["The embedding size", "One", "The sequence length"],
            answer: 1,
            explanation: "Softmax normalizes each row into a distribution over visible token positions."
          },
          {
            question: "Why mask future scores with negative infinity before softmax?",
            choices: ["Their probability becomes zero", "Their vectors become trainable", "It reduces vocabulary size"],
            answer: 0,
            explanation: "exp(-∞) is zero, so future positions contribute no attention weight."
          },
          {
            question: "What changes when adding multiple heads?",
            choices: ["Each head receives a different vocabulary", "The feature dimension is split into parallel relation spaces", "The causal mask is removed"],
            answer: 1,
            explanation: "Heads learn different Q/K/V subspaces, then their outputs are concatenated."
          }
        ]
      },
      {
        id: 4,
        slug: "ch04",
        url: "course/ch04.html",
        title: "Implementing a GPT Model from Scratch",
        shortTitle: "Assemble the architecture",
        promise: "Connect embeddings, attention, normalization, feed-forward layers, and shortcuts into a complete GPT.",
        description: "GPT configuration, layer normalization, GELU, feed-forward networks, residual paths, transformer blocks, and generation.",
        lab: "transformer",
        notebook: "../ch04/01_main-chapter-code/ch04.ipynb",
        duration: "120–160 min",
        prerequisites: ["Chapters 1–3", "PyTorch modules", "Tensor shape tracking"],
        outcomes: [
          "Explain every sublayer in a transformer block",
          "Calculate the GPT output shape and parameter count",
          "Implement autoregressive generation"
        ],
        lessons: [
          {
            number: "4.1",
            title: "Coding an LLM architecture",
            intuition: "Start with the outer contract: token IDs enter, vocabulary logits leave. Then replace each dummy component with a real one.",
            body: [
              "The GPT configuration centralizes vocabulary size, context length, embedding width, head count, layer count, and dropout. Those values determine every major tensor shape.",
              "A dummy model proves the data path before the internals are complete: token embeddings plus position embeddings, transformer blocks, final normalization, and an output projection."
            ],
            keyPoints: [
              "Configuration is the shape contract",
              "The sequence dimension is preserved throughout the stack",
              "The output dimension equals vocabulary size"
            ],
            passport: passport("[batch, tokens] IDs", "embedding → blocks → output head", "[batch, tokens, 50,257] logits"),
            code: code(
              "ch04.ipynb · outer GPT contract",
              String.raw`GPT_CONFIG_124M = {
    "vocab_size": 50257,
    "context_length": 1024,
    "emb_dim": 768,
    "n_heads": 12,
    "n_layers": 12,
    "drop_rate": 0.1,
    "qkv_bias": False,
}

logits = model(batch)
print(logits.shape)`,
              ["torch.Size([2, 4, 50257])"]
            )
          },
          {
            number: "4.2",
            title: "Normalizing activations with layer normalization",
            intuition: "Layer normalization recenters and rescales each token's features so later transformations receive a stable signal.",
            body: [
              "For each token vector, subtract its feature mean and divide by its feature standard deviation. Learned scale and shift parameters then restore flexibility.",
              "Unlike batch normalization, layer normalization does not mix statistics across different examples in the batch."
            ],
            keyPoints: [
              "Normalize over the final feature dimension",
              "Mean approaches zero and variance approaches one",
              "Learned scale and shift preserve representational freedom"
            ],
            passport: passport("[batch, tokens, 768]", "normalize each 768-feature token", "same shape, standardized features"),
            code: code(
              "ch04.ipynb · verify layer normalization",
              String.raw`out_ln = layer_norm(batch_example)
mean = out_ln.mean(dim=-1, keepdim=True)
var = out_ln.var(dim=-1, unbiased=False, keepdim=True)

print("Mean:", mean)
print("Variance:", var)`,
              [
                "Mean: tensor([[-0.0000], [-0.0000]])",
                "Variance: tensor([[0.9995], [0.9997]])"
              ]
            )
          },
          {
            number: "4.3",
            title: "Feed-forward networks and GELU",
            intuition: "Attention decides where to gather information; the feed-forward network decides how to transform the gathered features.",
            body: [
              "GPT expands each token from 768 features to four times that width, applies GELU, then projects back to 768. The operation is independent at every token position.",
              "GELU is smoother than ReLU and gates values according to both magnitude and sign rather than cutting every negative value to zero."
            ],
            keyPoints: [
              "Expansion creates a larger hidden workspace",
              "GELU provides a smooth nonlinear transformation",
              "Projection returns to the residual-stream width"
            ],
            passport: passport("[batch, tokens, 768]", "Linear 768→3072 → GELU → Linear 3072→768", "[batch, tokens, 768]"),
            code: code(
              "ch04.ipynb · feed-forward shape",
              String.raw`ffn = FeedForward(GPT_CONFIG_124M)
x = torch.rand(2, 3, 768)
out = ffn(x)

print(out.shape)`,
              ["torch.Size([2, 3, 768])"]
            )
          },
          {
            number: "4.4",
            title: "Adding shortcut connections",
            intuition: "A shortcut gives every block permission to make a small correction instead of rebuilding the entire signal.",
            body: [
              "The sublayer output is added to its input. If a transformation is initially unhelpful, the identity path can still carry information and gradients through the network.",
              "The notebook compares gradient magnitudes in deep networks with and without shortcuts, showing how residual paths protect earlier layers."
            ],
            keyPoints: [
              "Input and sublayer output shapes must match",
              "Residual addition preserves the original representation",
              "Gradient flow improves through deep stacks"
            ],
            passport: passport("x and sublayer(x)", "x + sublayer(x)", "same-shape corrected signal")
          },
          {
            number: "4.5",
            title: "The transformer block",
            intuition: "A GPT block is two residual updates: one from token communication and one from token-wise computation.",
            body: [
              "The pre-normalization design applies layer normalization before attention and before the feed-forward network. Dropout is applied to each sublayer output before residual addition.",
              "Because both sublayers return the embedding width, the block preserves [batch, tokens, embedding] and can be stacked repeatedly."
            ],
            keyPoints: [
              "LayerNorm → attention → dropout → residual",
              "LayerNorm → feed-forward → dropout → residual",
              "Shape preservation makes stacking simple"
            ],
            passport: passport("[2, 4, 768]", "one TransformerBlock", "[2, 4, 768]"),
            code: code(
              "ch04.ipynb · transformer block contract",
              String.raw`block = TransformerBlock(GPT_CONFIG_124M)
x = torch.rand(2, 4, 768)
output = block(x)

print("Input shape:", x.shape)
print("Output shape:", output.shape)`,
              ["Input shape: torch.Size([2, 4, 768])", "Output shape: torch.Size([2, 4, 768])"]
            )
          },
          {
            number: "4.6",
            title: "Coding the complete GPT model",
            intuition: "The model is a repeated shape-preserving context machine followed by one vocabulary projection.",
            body: [
              "Token and position embeddings create the residual stream. Twelve transformer blocks repeatedly enrich it, a final layer normalization stabilizes it, and the output head produces logits.",
              "The implementation contains about 163 million parameters before considering GPT-2 weight tying. Removing the duplicate output matrix gives roughly 124 million trainable parameters."
            ],
            keyPoints: [
              "12 blocks × 12 heads × 768 embedding width",
              "Output head maps 768 features to 50,257 logits",
              "Weight tying explains the 124M model name"
            ],
            passport: passport("[2, 4] token IDs", "GPTModel", "[2, 4, 50,257] logits"),
            code: code(
              "ch04.ipynb · parameter inspection",
              String.raw`model = GPTModel(GPT_CONFIG_124M)
total_params = sum(p.numel() for p in model.parameters())

print(f"Total parameters: {total_params:,}")
print("Size in float32:", total_params * 4 / (1024**2), "MB")`,
              ["Total parameters: 163,009,536", "Size in float32: 621.83 MB"]
            )
          },
          {
            number: "4.7",
            title: "Generating text",
            intuition: "Autoregressive generation turns one full-sequence forward pass into one selected next token.",
            body: [
              "Crop the input to the supported context length, run the model, keep only the last position's logits, select a token, and append it.",
              "An untrained model generates fluent-looking noise because its parameter values have not yet learned language statistics. Chapter 5 supplies that learning."
            ],
            keyPoints: [
              "Only the final position predicts the new token",
              "Argmax gives deterministic greedy decoding",
              "The loop grows the sequence one token at a time"
            ],
            passport: passport("[1, current_length]", "forward → last logits → argmax → append", "[1, current_length + 1]"),
            code: code(
              "ch04.ipynb · untrained generation",
              String.raw`out = generate_text_simple(
    model=model,
    idx=encoded_tensor,
    max_new_tokens=6,
    context_size=GPT_CONFIG_124M["context_length"],
)

print(tokenizer.decode(out.squeeze(0).tolist()))`,
              ["Hello, I am Featureiman Byeswickattribute argue"]
            )
          }
        ],
        quiz: [
          {
            question: "Why can transformer blocks be stacked without reshaping between them?",
            choices: ["Each block preserves the embedding shape", "Each block reduces sequence length", "The tokenizer runs again"],
            answer: 0,
            explanation: "Attention and the feed-forward network both return the residual-stream width."
          },
          {
            question: "What does the GPT output head change?",
            choices: ["Sequence length", "Embedding width into vocabulary logits", "Batch size into head count"],
            answer: 1,
            explanation: "It projects each 768-feature token vector to 50,257 token scores."
          },
          {
            question: "Why is untrained output meaningless?",
            choices: ["Causal masking is disabled", "The weights have not learned text statistics", "The vocabulary is empty"],
            answer: 1,
            explanation: "The architecture can run, but random parameters do not yet encode useful language behavior."
          }
        ]
      },
      {
        id: 5,
        slug: "ch05",
        url: "course/ch05.html",
        title: "Pretraining on Unlabeled Data",
        shortTitle: "The model learns language",
        promise: "Measure prediction error, train GPT, control decoding, save checkpoints, and load official GPT-2 weights.",
        description: "Cross-entropy, perplexity, training and validation loss, optimization, temperature, top-k, checkpoints, and pretrained weights.",
        lab: "training",
        notebook: "../ch05/01_main-chapter-code/ch05.ipynb",
        duration: "150–210 min",
        prerequisites: ["Chapters 1–4", "Gradients and optimizers", "Cross-entropy basics"],
        outcomes: [
          "Derive next-token cross-entropy from logits",
          "Read training curves and generated samples together",
          "Explain temperature and top-k sampling"
        ],
        lessons: [
          {
            number: "5.1",
            title: "Evaluating generative text models",
            intuition: "A useful training signal does not ask whether a whole paragraph is good. It asks how much probability the model assigned to each correct next token.",
            body: [
              "The model outputs logits for every position and vocabulary item. Softmax converts them to probabilities; indexing the target token extracts the probability assigned to the correct answer.",
              "Before training, those probabilities are tiny and generated text is incoherent. This establishes the baseline the optimizer must improve."
            ],
            keyPoints: [
              "One target token exists at every sequence position",
              "Correct-token probability is extracted from the vocabulary distribution",
              "Generation quality provides a qualitative check"
            ],
            passport: passport("logits [batch, tokens, vocab] + targets [batch, tokens]", "softmax + target lookup", "correct-token probabilities")
          },
          {
            number: "5.2",
            title: "Cross-entropy and perplexity",
            intuition: "Cross-entropy charges the model heavily for being confidently wrong and rewards it for assigning probability to the correct token.",
            body: [
              "Take the logarithm of correct-token probabilities, average them, and negate the result. PyTorch cross_entropy performs the same stable calculation directly from flattened logits.",
              "Perplexity is exp(loss). It can be read as the effective number of equally likely choices the model faces; lower is better."
            ],
            keyPoints: [
              "Use logits directly with cross_entropy",
              "Flatten batch and token dimensions together",
              "Perplexity is exponential in cross-entropy"
            ],
            passport: passport("[2, 3, 50,257] logits + [2, 3] targets", "flatten → cross_entropy", "scalar loss"),
            code: code(
              "ch05.ipynb · loss and perplexity",
              String.raw`logits_flat = logits.flatten(0, 1)
targets_flat = targets.flatten()

loss = torch.nn.functional.cross_entropy(logits_flat, targets_flat)
perplexity = torch.exp(loss)

print(loss)
print(perplexity)`,
              ["tensor(10.7940)", "tensor(48725.8203)"]
            )
          },
          {
            number: "5.3",
            title: "Training and validation losses",
            intuition: "Training loss measures fit to examples the optimizer sees. Validation loss checks whether the learned pattern transfers to held-out text.",
            body: [
              "The chapter splits the 5,145-token text into training and validation portions, creates data loaders, and averages batch losses without tracking gradients.",
              "A falling training loss with a rising validation loss signals memorization. The small teaching corpus makes this visible quickly."
            ],
            keyPoints: [
              "Evaluation uses model.eval() and torch.no_grad()",
              "Average over multiple batches for a stable estimate",
              "Watch the gap between training and validation"
            ],
            passport: passport("data loaders", "average batch cross-entropy", "train loss + validation loss"),
            code: code(
              "ch05.ipynb · untrained baseline",
              String.raw`with torch.no_grad():
    train_loss = calc_loss_loader(train_loader, model, device)
    val_loss = calc_loss_loader(val_loader, model, device)

print("Training loss:", train_loss)
print("Validation loss:", val_loss)`,
              ["Training loss: 10.9876", "Validation loss: 10.9811"]
            )
          },
          {
            number: "5.4",
            title: "Training an LLM",
            intuition: "The training loop is a disciplined rhythm: predict, measure, clear gradients, backpropagate, update, and occasionally evaluate.",
            body: [
              "AdamW updates model parameters from the loss gradient. The loop tracks tokens seen, evaluates at fixed intervals, and generates a sample after each epoch.",
              "Samples expose behavior that a scalar loss cannot: punctuation, local syntax, memorization, and the transition from random fragments to recognizable prose."
            ],
            keyPoints: [
              "optimizer.zero_grad() prevents unwanted gradient accumulation",
              "loss.backward() populates parameter gradients",
              "optimizer.step() changes the weights"
            ],
            passport: passport("input/target batch + current weights", "forward → loss → backward → AdamW", "slightly improved weights"),
            code: code(
              "ch05.ipynb · core optimization step",
              String.raw`optimizer.zero_grad()
loss = calc_loss_batch(input_batch, target_batch, model, device)
loss.backward()
optimizer.step()

tokens_seen += input_batch.numel()`,
              [
                "Epoch 1 train loss: 9.817",
                "Epoch 5 train loss: 3.879",
                "Epoch 10 train loss: 0.569"
              ]
            )
          },
          {
            number: "5.5",
            title: "Temperature scaling",
            intuition: "Temperature does not teach the model anything. It changes how sharply we interpret the model's existing preferences.",
            body: [
              "Divide logits by temperature before softmax. Temperatures below one amplify differences and make high-scoring tokens more dominant; temperatures above one flatten the distribution.",
              "Sampling from the resulting distribution allows several plausible continuations instead of always choosing argmax."
            ],
            keyPoints: [
              "Low temperature is more deterministic",
              "High temperature increases diversity and risk",
              "Temperature changes decoding, not model weights"
            ],
            passport: passport("next-token logits", "logits ÷ temperature → softmax", "sampling distribution")
          },
          {
            number: "5.6",
            title: "Top-k sampling",
            intuition: "Top-k removes the long tail before sampling, preventing very unlikely tokens from winning by chance.",
            body: [
              "Keep only the k largest logits and replace the rest with negative infinity. Softmax then renormalizes probability over the surviving candidates.",
              "Combining top-k with temperature gives a useful control pair: top-k limits the candidate set while temperature controls its sharpness."
            ],
            keyPoints: [
              "torch.topk finds the cutoff",
              "Masked logits receive zero probability",
              "k=1 becomes greedy decoding"
            ],
            passport: passport("50,257 logits", "keep top k → mask rest → temperature → sample", "one token ID"),
            code: code(
              "ch05.ipynb · top-k distribution",
              String.raw`top_k = 3
top_logits, top_pos = torch.topk(next_token_logits, top_k)
new_logits = torch.where(
    next_token_logits < top_logits[-1],
    torch.tensor(float("-inf")),
    next_token_logits,
)

print(torch.softmax(new_logits, dim=0))`,
              ["tensor([0.0615, 0.0000, 0.0000, 0.5775, 0.0000, 0.0000, 0.0000, 0.3610, 0.0000])"]
            )
          },
          {
            number: "5.7",
            title: "Saving and loading model weights",
            intuition: "A checkpoint preserves learned numbers; the Python class preserves the architecture that knows how to use them.",
            body: [
              "state_dict stores parameter tensors by name. Recreate the same model configuration, load those tensors, and switch to evaluation mode before generation.",
              "Optimizer state can also be saved when training must resume with its momentum and adaptive statistics intact."
            ],
            keyPoints: [
              "Save model.state_dict(), not the teaching notebook",
              "Architecture and checkpoint keys must match",
              "Use map_location when moving between devices"
            ],
            passport: passport("trained module", "serialize state_dict", ".pth checkpoint")
          },
          {
            number: "5.8",
            title: "Loading pretrained GPT-2 weights",
            intuition: "The model you built is structurally compatible with GPT-2, so official learned tensors can be assigned into your own PyTorch modules.",
            body: [
              "The download utility retrieves GPT-2 configuration and parameter arrays. Assignment functions carefully map OpenAI tensor names and layouts into the from-scratch implementation.",
              "The dramatic output improvement proves an important separation: the architecture was already correct; useful language behavior lived in the trained weights."
            ],
            keyPoints: [
              "Configuration must match the selected GPT-2 size",
              "Some weight matrices require transposition or splitting",
              "Loaded weights transform nonsense into coherent continuation"
            ],
            passport: passport("GPTModel + OpenAI parameter arrays", "name and shape mapping", "working pretrained GPT-2"),
            code: code(
              "ch05.ipynb · pretrained continuation",
              String.raw`token_ids = generate(
    model=gpt,
    idx=text_to_token_ids("Every effort moves you", tokenizer),
    max_new_tokens=25,
    context_size=NEW_CONFIG["context_length"],
    top_k=50,
    temperature=1.5,
)

print(token_ids_to_text(token_ids, tokenizer))`,
              [
                "Every effort moves you toward finding an ideal new way to practice something!",
                "What makes us want to be on top of that?"
              ]
            )
          }
        ],
        quiz: [
          {
            question: "What happens to the correct target token when cross-entropy improves?",
            choices: ["Its probability generally rises", "Its ID becomes smaller", "The context length shrinks"],
            answer: 0,
            explanation: "Lower cross-entropy means the model assigns more probability to correct next tokens."
          },
          {
            question: "Which decoding control removes low-ranked candidates entirely?",
            choices: ["Temperature", "Top-k", "Layer normalization"],
            answer: 1,
            explanation: "Top-k masks every token below the kth largest logit."
          },
          {
            question: "Why does loading GPT-2 weights improve output without changing the class?",
            choices: ["The class already implements the correct architecture", "The tokenizer becomes character-level", "The output vocabulary is removed"],
            answer: 0,
            explanation: "The same computation becomes useful once its parameter tensors contain learned language structure."
          }
        ]
      },
      {
        id: 6,
        slug: "ch06",
        url: "course/ch06.html",
        title: "Finetuning for Text Classification",
        shortTitle: "Teach GPT one decision",
        promise: "Reuse pretrained language features and train GPT to classify SMS messages as spam or not spam.",
        description: "Classification finetuning, dataset balancing, data loaders, pretrained weights, classification heads, loss, accuracy, and inference.",
        lab: "classifier",
        notebook: "../ch06/01_main-chapter-code/ch06.ipynb",
        duration: "120–160 min",
        prerequisites: ["Chapters 1–5", "Supervised learning", "Train/validation/test splits"],
        outcomes: [
          "Choose which model layers to finetune",
          "Turn sequence representations into class logits",
          "Evaluate and use a trained spam classifier"
        ],
        lessons: [
          {
            number: "6.1",
            title: "Two categories of finetuning",
            intuition: "Classification finetuning changes the output question; instruction finetuning changes the model's response pattern.",
            body: [
              "A classifier returns a fixed label set such as spam or not spam. An instruction-following model continues generating arbitrary text.",
              "Both begin from a pretrained language model because its internal representations already encode useful linguistic structure."
            ],
            keyPoints: [
              "Classification output has a fixed number of classes",
              "Instruction output remains a token sequence",
              "Pretrained features reduce task-specific data needs"
            ],
            passport: passport("pretrained GPT", "replace objective and selected output layers", "task-specialized model")
          },
          {
            number: "6.2",
            title: "Preparing the SMS dataset",
            intuition: "A classifier can learn the class frequency instead of the class meaning if the dataset is badly imbalanced.",
            body: [
              "The original dataset contains 4,825 ham messages and only 747 spam messages. The notebook samples 747 ham examples to create a balanced 1,494-message dataset.",
              "Labels are converted to integers, the rows are shuffled, and 70/10/20 percent splits create training, validation, and test sets."
            ],
            keyPoints: [
              "Balance prevents a trivial majority-class strategy",
              "Shuffle before splitting",
              "Keep the test set untouched until final evaluation"
            ],
            passport: passport("5,572 labeled messages", "balance → encode labels → split", "train/validation/test CSV files"),
            code: code(
              "ch06.ipynb · balance the labels",
              String.raw`num_spam = df[df["Label"] == "spam"].shape[0]
ham_subset = df[df["Label"] == "ham"].sample(
    num_spam,
    random_state=123,
)
balanced_df = pd.concat([ham_subset, df[df["Label"] == "spam"]])

print(balanced_df["Label"].value_counts())`,
              ["ham     747", "spam    747"]
            )
          },
          {
            number: "6.3",
            title: "Creating classification data loaders",
            intuition: "Every message must become the same length so examples can form a rectangular batch.",
            body: [
              "The SpamDataset tokenizes each message, truncates to a maximum length, and pads shorter sequences with the GPT-2 end-of-text token.",
              "The data loader returns token IDs shaped [batch, max_length] and one integer label per message."
            ],
            keyPoints: [
              "Padding creates equal-length sequences",
              "Truncation bounds compute",
              "Labels have shape [batch], not [batch, tokens]"
            ],
            passport: passport("variable-length messages", "tokenize → truncate → pad → batch", "inputs [8, 120] + labels [8]"),
            code: code(
              "ch06.ipynb · classification batch",
              String.raw`input_batch, target_batch = next(iter(train_loader))

print("Input batch:", input_batch.shape)
print("Label batch:", target_batch.shape)
print("Training batches:", len(train_loader))`,
              ["Input batch: torch.Size([8, 120])", "Label batch: torch.Size([8])", "Training batches: 130"]
            )
          },
          {
            number: "6.4",
            title: "Initializing with pretrained weights",
            intuition: "Pretraining has already built language features. Classification finetuning should adapt them, not discard them.",
            body: [
              "The chapter initializes the from-scratch GPT architecture, downloads the 124M GPT-2 parameter arrays, and assigns them into the model.",
              "A generated sample confirms that the weights load correctly before changing the output head."
            ],
            keyPoints: [
              "Use the same architecture and tokenizer as pretraining",
              "Verify generation before task modification",
              "Start from language-aware features"
            ],
            passport: passport("GPT architecture + GPT-2 arrays", "load_weights_into_gpt", "pretrained GPTModel")
          },
          {
            number: "6.5",
            title: "Adding a classification head",
            intuition: "Replace the 50,257-way vocabulary question with a two-way class question.",
            body: [
              "The output head becomes Linear(768, 2). The notebook freezes the whole model, then unfreezes the final transformer block, final layer normalization, and new output head.",
              "Only the final token's two logits are used because its causal representation summarizes the preceding message."
            ],
            keyPoints: [
              "New head outputs two logits",
              "Most pretrained parameters remain frozen",
              "Use logits from the final non-padding-relevant position"
            ],
            passport: passport("[batch, tokens, 768] final hidden states", "Linear(768, 2) at selected token", "[batch, 2] class logits"),
            code: code(
              "ch06.ipynb · class logits",
              String.raw`model.out_head = torch.nn.Linear(
    in_features=BASE_CONFIG["emb_dim"],
    out_features=2,
)

with torch.no_grad():
    outputs = model(inputs)

print(outputs.shape)
print(outputs[:, -1, :])`,
              ["torch.Size([1, 4, 2])", "tensor([[-3.5983, 3.9902]])"]
            )
          },
          {
            number: "6.6",
            title: "Classification loss and accuracy",
            intuition: "Cross-entropy is still the objective, but now each example has one target class instead of one target token at every position.",
            body: [
              "The loss function selects the final token's class logits and compares them with integer labels. Accuracy takes argmax and counts exact class matches.",
              "Before finetuning, accuracy sits near chance because the new classification head is randomly initialized."
            ],
            keyPoints: [
              "Use outputs[:, -1, :] for the class decision",
              "Cross-entropy accepts two logits and one integer label",
              "A balanced binary task has a 50% chance baseline"
            ],
            passport: passport("[batch, 2] logits + [batch] labels", "cross_entropy / argmax", "scalar loss / accuracy"),
            code: code(
              "ch06.ipynb · baseline metrics",
              String.raw`train_accuracy = calc_accuracy_loader(train_loader, model, device, num_batches=10)
val_accuracy = calc_accuracy_loader(val_loader, model, device, num_batches=10)
test_accuracy = calc_accuracy_loader(test_loader, model, device, num_batches=10)

print(train_accuracy, val_accuracy, test_accuracy)`,
              ["Training accuracy: 46.25%", "Validation accuracy: 45.00%", "Test accuracy: 48.75%"]
            )
          },
          {
            number: "6.7",
            title: "Finetuning on supervised data",
            intuition: "The loop looks like pretraining, but the target and the small set of trainable parameters are different.",
            body: [
              "AdamW updates the selected layers for five epochs. The loop evaluates loss frequently and reports accuracy after each epoch.",
              "Validation accuracy reaches 97.5% while the final untouched test accuracy is 95.67%, showing strong transfer from the pretrained model."
            ],
            keyPoints: [
              "Task labels replace next-token targets",
              "Only parameters with requires_grad=True update",
              "Use validation metrics for training decisions"
            ],
            passport: passport("message batches + class labels", "classification finetuning", "spam-specialized GPT"),
            code: code(
              "ch06.ipynb · final metrics",
              String.raw`train_accuracy = calc_accuracy_loader(train_loader, model, device)
val_accuracy = calc_accuracy_loader(val_loader, model, device)
test_accuracy = calc_accuracy_loader(test_loader, model, device)

print(f"Training accuracy: {train_accuracy*100:.2f}%")
print(f"Validation accuracy: {val_accuracy*100:.2f}%")
print(f"Test accuracy: {test_accuracy*100:.2f}%")`,
              ["Training accuracy: 97.21%", "Validation accuracy: 97.32%", "Test accuracy: 95.67%"]
            )
          },
          {
            number: "6.8",
            title: "Using the LLM as a spam classifier",
            intuition: "Production inference repeats the training preprocessing exactly, then converts one argmax class ID back into a human label.",
            body: [
              "Tokenize, truncate, pad to the training length, move the tensor to the model device, and disable gradient tracking.",
              "The helper maps class 1 to spam and class 0 to not spam, then the model state is saved for reuse."
            ],
            keyPoints: [
              "Inference preprocessing must match training",
              "model.eval() disables dropout",
              "Save the finetuned state_dict"
            ],
            passport: passport("one SMS string", "tokenize → pad → GPT → final argmax", "\"spam\" or \"not spam\""),
            code: code(
              "ch06.ipynb · classify two messages",
              String.raw`print(classify_review(
    "You are a winner selected to receive $1000 cash.",
    model, tokenizer, device, max_length=train_dataset.max_length,
))

print(classify_review(
    "Are we still on for dinner tonight?",
    model, tokenizer, device, max_length=train_dataset.max_length,
))`,
              ["spam", "not spam"]
            )
          }
        ],
        quiz: [
          {
            question: "Why balance the ham and spam classes?",
            choices: ["To shorten every message", "To prevent majority-class guessing from looking accurate", "To increase vocabulary size"],
            answer: 1,
            explanation: "A model predicting ham for everything would score highly on the original imbalanced data."
          },
          {
            question: "What replaces the vocabulary output head?",
            choices: ["Linear(768, 2)", "Embedding(2, 768)", "Softmax(50257)"],
            answer: 0,
            explanation: "The classifier needs two class logits instead of one logit per vocabulary token."
          },
          {
            question: "Why start from pretrained GPT-2 weights?",
            choices: ["They already encode useful language features", "They contain the spam labels", "They remove the need for a tokenizer"],
            answer: 0,
            explanation: "Finetuning redirects general language representations using far less labeled data."
          }
        ]
      },
      {
        id: 7,
        slug: "ch07",
        url: "course/ch07.html",
        title: "Finetuning to Follow Instructions",
        shortTitle: "Teach GPT to answer",
        promise: "Format instruction data, mask padding loss, finetune a pretrained GPT, generate responses, and evaluate them.",
        description: "Instruction formatting, dataset batches, padding masks, supervised finetuning, response extraction, and model-based evaluation.",
        lab: "instruction",
        notebook: "../ch07/01_main-chapter-code/ch07.ipynb",
        duration: "160–220 min",
        prerequisites: ["Chapters 1–6", "Autoregressive generation", "Supervised finetuning"],
        outcomes: [
          "Format instruction examples as next-token sequences",
          "Explain why padding targets use -100",
          "Generate, save, and score model responses"
        ],
        lessons: [
          {
            number: "7.1",
            title: "Introduction to instruction finetuning",
            intuition: "The model still predicts the next token. Instruction finetuning changes the kinds of sequences it practices.",
            body: [
              "Examples pair a natural-language task with a desired response. Concatenating instruction, optional input, and output creates one sequence the language model can learn.",
              "Pretraining supplies language ability; supervised instruction finetuning teaches when and how to express that ability as a helpful answer."
            ],
            keyPoints: [
              "The architecture and tokenizer stay the same",
              "Training examples adopt a consistent prompt template",
              "Desired responses become the continuation targets"
            ],
            passport: passport("pretrained GPT + instruction examples", "supervised next-token finetuning", "instruction-following GPT")
          },
          {
            number: "7.2",
            title: "Preparing instruction data",
            intuition: "A stable text template turns structured JSON into the exact conversation pattern the model should imitate.",
            body: [
              "The dataset contains 1,100 entries with instruction, optional input, and output fields. The chapter uses 85% for training, 5% for validation, and 10% for testing.",
              "format_input creates the instruction portion. The desired response is appended under a Response heading."
            ],
            keyPoints: [
              "Keep field order and headings consistent",
              "Omit the input section when it is empty",
              "Reserve test outputs for final comparison"
            ],
            passport: passport("JSON instruction/input/output fields", "format into one prompt-response string", "tokenizable training sequence"),
            code: code(
              "ch07.ipynb · instruction format",
              String.raw`entry = data[50]
model_input = format_input(entry)
desired_response = f"\n\n### Response:\n{entry['output']}"

print(model_input + desired_response)`,
              [
                "### Instruction:",
                "Identify the correct spelling of the following word.",
                "### Input:",
                "Ocassion",
                "### Response:",
                "The correct spelling is 'Occasion.'"
              ]
            )
          },
          {
            number: "7.3",
            title: "Organizing data into training batches",
            intuition: "Padding makes sequences rectangular, but padded targets must not teach the model to produce endless padding.",
            body: [
              "The custom collate function pads each batch to its longest example, creates next-token targets by shifting, and replaces repeated padding targets with -100.",
              "PyTorch cross-entropy ignores target -100 by default, so those positions contribute no loss while the first end-of-text token remains learnable."
            ],
            keyPoints: [
              "Pad inputs with token ID 50256",
              "Shift targets by one position",
              "Use -100 to ignore unnecessary padded target positions"
            ],
            passport: passport("variable-length token lists", "pad → shift → mask repeated padding", "input/target matrices"),
            code: code(
              "ch07.ipynb · masked padding targets",
              String.raw`inputs, targets = custom_collate_fn((
    [0, 1, 2, 3, 4],
    [5, 6],
    [7, 8, 9],
))

print(inputs)
print(targets)`,
              [
                "inputs:  [[0,1,2,3,4], [5,6,50256,50256,50256], [7,8,9,50256,50256]]",
                "targets: [[1,2,3,4,50256], [6,50256,-100,-100,-100], [8,9,50256,-100,-100]]"
              ]
            )
          },
          {
            number: "7.4",
            title: "Creating instruction data loaders",
            intuition: "Dynamic batch padding saves work by matching the longest example in each batch instead of the longest example in the whole dataset.",
            body: [
              "A partial function fixes device and padding settings for the custom collator. Train batches shuffle; validation and test batches preserve order.",
              "Input and target shapes vary between batches because different groups have different maximum sequence lengths."
            ],
            keyPoints: [
              "Batch size is eight",
              "Sequence length can vary from batch to batch",
              "Inputs and targets always have matching shapes"
            ],
            passport: passport("InstructionDataset examples", "DataLoader + custom_collate_fn", "[8, batch_max_length] tensors"),
            code: code(
              "ch07.ipynb · dynamic batch shape",
              String.raw`for inputs, targets in train_loader:
    print(inputs.shape, targets.shape)
    break`,
              ["torch.Size([8, 61]) torch.Size([8, 61])"]
            )
          },
          {
            number: "7.5",
            title: "Loading a pretrained LLM",
            intuition: "Instruction examples are too small to teach language from zero, so finetuning begins from a 355M-parameter GPT-2 model.",
            body: [
              "The chapter loads GPT-2 medium weights into the same from-scratch GPTModel implementation. Before finetuning, the model often repeats the instruction or fails to follow the requested transformation.",
              "That baseline distinguishes language fluency from instruction-following behavior."
            ],
            keyPoints: [
              "Use the 355M configuration for stronger instruction behavior",
              "Test one prompt before optimization",
              "Fluency alone does not guarantee task compliance"
            ],
            passport: passport("GPTModel + GPT-2 medium weights", "load pretrained tensors", "fluent base model")
          },
          {
            number: "7.6",
            title: "Finetuning on instruction data",
            intuition: "Every desired answer becomes a continuation the model should make more probable.",
            body: [
              "The training loop reuses the chapter 5 next-token loss. The difference lies in the formatted examples and masked padding targets.",
              "After two epochs, the validation loss falls substantially and generated samples begin following the requested format and task."
            ],
            keyPoints: [
              "The same language-model loss trains instruction behavior",
              "AdamW updates the pretrained weights with a small learning rate",
              "Validation loss checks transfer to unseen instructions"
            ],
            passport: passport("formatted instruction batches", "next-token optimization", "instruction-tuned weights"),
            code: code(
              "ch07.ipynb · initial and trained loss",
              String.raw`with torch.no_grad():
    train_loss = calc_loss_loader(train_loader, model, device, num_batches=5)
    val_loss = calc_loss_loader(val_loader, model, device, num_batches=5)

print("Initial training loss:", train_loss)
print("Initial validation loss:", val_loss)

train_model_simple(...)`,
              [
                "Initial training loss: 3.8259",
                "Initial validation loss: 3.7619",
                "Epoch 1 step 000000: train 2.637, validation 2.626",
                "Epoch 1 step 000115: train 0.519, validation 0.665"
              ]
            )
          },
          {
            number: "7.7",
            title: "Extracting and saving responses",
            intuition: "The generated sequence contains both prompt and answer. Evaluation needs only the newly generated response.",
            body: [
              "Decode the complete generated token sequence, remove the original input prefix, strip any Response heading, and store the remainder in the test entry.",
              "The resulting JSON keeps the reference output and model response side by side for inspection or automated scoring."
            ],
            keyPoints: [
              "Slice away the known prompt prefix",
              "Generate until EOS or the token limit",
              "Save responses with the original test examples"
            ],
            passport: passport("prompt tokens + generated tokens", "decode → remove prompt → clean response", "model_response string"),
            code: code(
              "ch07.ipynb · compare a response",
              String.raw`print("Correct response:")
print("The car is as fast as lightning.")

print("Model response:")
print("The car is as fast as a bullet.")`,
              ["Correct response: The car is as fast as lightning.", "Model response: The car is as fast as a bullet."]
            )
          },
          {
            number: "7.8",
            title: "Evaluating the finetuned LLM",
            intuition: "Open-ended responses need judgment beyond exact string equality.",
            body: [
              "The chapter sends the instruction, reference output, and model response to a local Llama model through Ollama and requests a score from 0 to 100.",
              "Model-based evaluation is flexible but imperfect. Inspect examples, use a consistent rubric, and treat the aggregate score as one signal rather than absolute truth."
            ],
            keyPoints: [
              "Evaluation prompt includes input, reference, and candidate response",
              "Constrain the judge to return an integer for aggregation",
              "Review low and high scores manually"
            ],
            passport: passport("reference + model response", "local LLM judge rubric", "0–100 score"),
            code: code(
              "ch07.ipynb · local judge summary",
              String.raw`scores = generate_model_scores(test_data, "model_response")

print(f"Number of scores: {len(scores)} of {len(test_data)}")
print(f"Average score: {sum(scores)/len(scores):.2f}")`,
              ["Number of scores: 110 of 110", "Average score: 49.45"]
            )
          },
          {
            number: "7.9",
            title: "Where to go next",
            intuition: "Instruction finetuning teaches imitation of good answers. Preference tuning and evaluation continue the path toward aligned, reliable behavior.",
            body: [
              "The repository includes Direct Preference Optimization, dataset generation and improvement, near-duplicate detection, local evaluation, and a user interface.",
              "It also includes modern from-scratch architectures so you can transfer the principles learned with GPT-2 to Llama, Qwen, Gemma, OLMo, and other models."
            ],
            keyPoints: [
              "DPO learns preferences between response pairs",
              "Dataset quality can matter more than raw quantity",
              "Architecture names change; tensor reasoning transfers"
            ],
            passport: passport("instruction-tuned base", "preference data + evaluation + iteration", "more aligned and reliable assistant")
          }
        ],
        quiz: [
          {
            question: "Why are repeated padding targets replaced with -100?",
            choices: ["To increase their probability", "So cross-entropy ignores them", "To change the tokenizer vocabulary"],
            answer: 1,
            explanation: "PyTorch cross-entropy ignores targets equal to its default ignore_index of -100."
          },
          {
            question: "Does instruction finetuning require a new model architecture?",
            choices: ["Yes, attention is replaced", "No, it reuses next-token prediction with different examples", "Yes, tokenization is removed"],
            answer: 1,
            explanation: "The same GPT architecture learns the prompt-response pattern through supervised sequences."
          },
          {
            question: "Why is exact-match accuracy often insufficient for responses?",
            choices: ["Many different phrasings can be correct", "Responses have no tokens", "The model has only two outputs"],
            answer: 0,
            explanation: "Open-ended tasks can have multiple semantically correct answers with different wording."
          }
        ]
      }
    ]
  };
})();
