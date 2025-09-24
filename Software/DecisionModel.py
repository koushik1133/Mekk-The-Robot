import ollama


def askLLM(query : str) -> str:
    return ollama.generate(model="tinyllama", prompt=query)

