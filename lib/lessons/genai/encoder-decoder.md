You built a GPT-style block with a causal mask ([[transformer-block]]). That is one of **three** kinds of transformer. The only real difference between them is one question: **who may look at whom?**

## Three jobs, three designs

| Job | May words see the future? | Design | Example |
| Understand a text | yes, it is all there | encoder | BERT |
| Continue a text | no | decoder | GPT, Llama |
| Turn one text into another | source: yes, target: no | encoder-decoder | T5, Whisper |

!fig s4-attn-kinds

## The encoder: read everything

Take the block and **remove the causal mask**. Now "bank" can look left and right and see "river" wherever it stands.

But then we cannot train it with "guess the next word", because it can see the next word. So we hide words instead:

"The cat [MASK] on the mat" and the answer is "sat".

This is **masked language modelling**. An encoder gives you good vectors, for search, for classification. It does not write text.

## The decoder: write

This is what you built. With the causal mask, one pass over a text of 1000 tokens gives 1000 exercises at once, "what comes next?" at every place. And for writing you just loop: guess, append, guess again.

## The encoder-decoder: translate

For translation we have two texts. The source is complete, so an encoder reads it. The target is written word by word, so a decoder writes it. How does the writer look at the source?

With **cross-attention**. It is the same formula, but the parts come from two places:

$$ \text{softmax}\left(\frac{Q_{\text{decoder}} \, K_{\text{encoder}}^T}{\sqrt{d_k}}\right) V_{\text{encoder}} $$

- **Q** from the decoder: "I am about to write the next word, what do I need?"
- **K, V** from the encoder: the source text.

If the target has 4 words and the source 6, the weights are a 4 × 6 table. It does not have to be square.

!flow s4-cross-attn

A decoder block here has three parts: masked self-attention, cross-attention, FFN.

?? In cross-attention, where do the keys come from?
* The encoder output
- The decoder
- A learned table
= The decoder asks (Q); the source text answers (K and V).

## Why did decoders win?

Almost every famous model today is a decoder only. Three reasons:

1. **Simple.** One stack, one kind of attention, one training task.
2. **Efficient.** Every token is an exercise. BERT learns only from the hidden 15%.
3. **General.** Any task can be written as text to continue: "Translate to French: cheese =". So the source goes into the prompt, and no encoder is needed.

Encoders did not die. When you need a vector for a text (search, RAG), an encoder is smaller, faster and usually better. You will meet them again in [[embedding-models]] later.

## In code: one mask apart

```torch
import torch
import torch.nn.functional as F

torch.manual_seed(0)
x = torch.randn(1, 4, 8)          # 4 tokens
src = torch.randn(1, 6, 8)        # a source text with 6 tokens

enc = F.scaled_dot_product_attention(x, x, x)
dec = F.scaled_dot_product_attention(x, x, x, is_causal=True)
cross = F.scaled_dot_product_attention(x, src, src)
print(tuple(enc.shape), tuple(dec.shape), tuple(cross.shape))

print(torch.allclose(dec[0, 0], x[0, 0]))       # the first word can only see itself
print(torch.allclose(enc[0, 3], dec[0, 3]))     # the last word sees everything either way
```
```out
(1, 4, 8) (1, 4, 8) (1, 4, 8)
True
True
```

One function, three calls. Encoder: no mask. Decoder: mask. Cross: other K and V.
