export class ComprasApi {
  constructor(baseUrl = "https://jsonplaceholder.typicode.com/posts") {
    this.baseUrl = baseUrl;
  }

  async listar() {
    const response = await fetch(this.baseUrl);

    if (!response.ok) {
      throw new Error(
        Erro ao carregar itens (HTTP ${response.status})
      );
    }

    const dados = await response.json();

    return dados.slice(0, 5);
  }

  async criar(novoItem) {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(novoItem)
    });

    if (!response.ok) {
      throw new Error(
        Erro ao cadastrar item (HTTP ${response.status})
      );
    }

    return await response.json();
  }
}
