// ============================
// 🔹 Armazena o usuário logado
// ============================
let usuario = JSON.parse(localStorage.getItem("usuarioLogado")) || null;

// 🔹 Lista local de IDs de favoritos
let favoritosUsuario = [];

// Quando a página carrega
window.onload = async () => {
    if (usuario) {
        atualizarMenuLogado();
        if (usuario.tipo !== "ADMIN" && usuario.tipo !== "ADMINISTRADOR") {
            await carregarFavoritosUsuario();
        }
    }
};

// ============================
// 🔹 Controle de telas
// ============================
function mostrarTela(nome) {
    document.querySelectorAll(".tela").forEach(t => t.classList.add("hidden"));
    document.getElementById("tela-" + nome).classList.remove("hidden");
}

function voltar() {
    document.querySelectorAll(".tela").forEach(t => t.classList.add("hidden"));
}

// ============================
// 🔹 Menu após login
// ============================
function atualizarMenuLogado() {

    document.getElementById("menu-deslogado").classList.add("hidden");
    document.getElementById("menu-logado").classList.remove("hidden");

    document.getElementById("usuario-logado").innerText =
        `Logada como: ${usuario.nome} (${usuario.tipo})`;

    const btnMidia = document.getElementById("btn-cadastrar-midia");
    const btnFavoritos = document.getElementById("btn-favoritos");

    // 🔥 Oculta favoritos para ADMIN
    if (usuario.tipo === "ADMIN" || usuario.tipo === "ADMINISTRADOR") {
        btnMidia.classList.remove("hidden");
        btnFavoritos.classList.add("hidden");
        btnMidia.onclick = () => mostrarTela("cadastrar-midia");
    } else {
        btnMidia.classList.add("hidden");
        btnFavoritos.classList.remove("hidden");
    }

    const btnCartoes = document.getElementById("btn-cartoes");

    if (usuario.tipo === "CLIENTE") {
        btnCartoes.classList.remove("hidden");
    } else {
        btnCartoes.classList.add("hidden");
    }
}
// =========================
//   FUNÇÕES DE CARTÕES
// =========================
// ==========================
// TELA – CARREGAR CARTÕES
// ==========================
async function carregarCartoes() {
const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
    console.log("👤 Usuário logado:", usuario);
    console.log(usuario.email)
    if (!usuario || !usuario.email) {
        alert("Usuário não encontrado no armazenamento local!");
        return;
    }

    const email = usuario.email;
    const url = `http://localhost:8080/api/cartoes/${email}`;

    console.log("🔍 Buscando cartões em:", url);

    try {
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const cartoes = await resposta.json();
        console.log("📦 Resposta do backend:", cartoes);

        if (!Array.isArray(cartoes)) {
            console.error("❌ Backend NÃO retornou uma lista! Recebido:", cartoes);
            alert("Erro: o servidor não retornou a lista de cartões.");
            return;
        }

        const lista = document.getElementById("lista-cartoes");
        if (!lista) {
            console.error("❌ Elemento #lista-cartoes não encontrado no HTML!");
            return;
        }

        lista.innerHTML = "";

        if (cartoes.length === 0) {
            lista.innerHTML = "<p>Nenhum cartão cadastrado.</p>";
            return;
        }

        cartoes.forEach(c => {
            const div = document.createElement("div");
            div.classList.add("item");

            div.innerHTML = `
                <p><strong>Número:</strong> ${c.numero}</p>
                <p><strong>Nome:</strong> ${c.nomeImpresso}</p>
                <p><strong>Validade:</strong> ${c.validade}</p>
                <p><strong>CVV:</strong> ${c.cvv}</p>
                <button onclick="editarCartao('${c.id}')">Editar</button>
            `;

            lista.appendChild(div);
        });

        mostrarTela("cartoes");

    } catch (erro) {
        console.error("❌ Erro ao carregar cartões:", erro);
        alert("Erro ao buscar cartões: " + erro.message);
    }
}

function deletarCartao(id) {
    fetch(`http://localhost:8080/cartao/${id}`, {
        method: "DELETE"
    })
        .then(() => carregarCartoes());
}

let cartaoEditandoId = null;

async function editarCartao(id) {
    cartaoEditandoId = id;

    mostrarTela("editar-cartao");

    const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
    const email = usuario.email;

    const url = `http://localhost:8080/api/cartoes/${email}`;

    const resp = await fetch(url);
    const lista = await resp.json();

    const c = lista.find(x => x.id == id);

    document.getElementById("edit-numero").value = c.numero ?? "";
    document.getElementById("edit-nome").value   = c.nomeImpresso ?? "";
    document.getElementById("edit-validade").value = c.validade ?? "";
    document.getElementById("edit-cvv").value = c.cvv ?? "";
}


async function salvarEdicaoCartao() {

    const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
    const email = usuario.email;

    const atualizado = {
        numero: document.getElementById("edit-numero").value,
        nome: document.getElementById("edit-nome").value,
        validade: document.getElementById("edit-validade").value,
        cvv: document.getElementById("edit-cvv").value
    };

    await fetch(`http://localhost:8080/api/cartoes/${email}/${cartaoEditandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(atualizado)
    });

    carregarCartoes();
}



// ============================
// 🔹 Logout
// ============================
function logout() {
    usuario = null;
    favoritosUsuario = [];
    localStorage.removeItem("usuarioLogado");

    document.getElementById("menu-logado").classList.add("hidden");
    document.getElementById("menu-deslogado").classList.remove("hidden");

    voltar();
}

// ============================
// 🔹 Cadastro de usuário
// ============================
async function cadastrarUsuario() {
    const tipo = document.getElementById("cad-tipo").value;

    if (!tipo) return alert("Selecione o tipo de usuário.");

    const payload = {
        tipo: tipo,
        nome: document.getElementById("cad-nome").value.trim(),
        dataNascimento: document.getElementById("cad-nascimento").value,
        email: document.getElementById("cad-email").value.trim(),
        senha: document.getElementById("cad-senha").value,
        confirmaSenha: document.getElementById("cad-confirma").value,
        cpfCnpj: document.getElementById("cad-cpf").value.trim()
    };

    if (tipo === "CLIENTE") {
        payload.numeroCartao = document.getElementById("cad-cartao").value.trim();
        payload.validadeCartao = document.getElementById("cad-validade").value.trim();
        payload.codSeguranca = document.getElementById("cad-cvv").value.trim();
        payload.nomeTitular = document.getElementById("cad-titular").value.trim();
    }

    if (!payload.nome || !payload.dataNascimento || !payload.email ||
        !payload.senha || !payload.confirmaSenha || !payload.cpfCnpj) {
        return alert("Preencha todos os campos obrigatórios.");
    }

    if (payload.senha !== payload.confirmaSenha) {
        return alert("As senhas não conferem.");
    }

    try {
        const resposta = await fetch("http://localhost:8080/api/usuarios/cadastrar", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        if (!resposta.ok) {
            return alert("Erro ao cadastrar!");
        }

        alert("Cadastro realizado com sucesso!");
        mostrarTela("confirmar");

    } catch (e) {
        alert("Erro ao conectar ao servidor.");
    }
}

// ============================
// 🔹 Exibir campos de cartão
// ============================
function atualizarTipoCadastro() {
    const tipo = document.getElementById("cad-tipo").value;
    document.getElementById("cadastro-cartao").classList.toggle("hidden", tipo !== "CLIENTE");
}

// ============================
// 🔹 Confirmar token
// ============================
async function confirmarToken() {
    const payload = {
        email: document.getElementById("conf-email").value,
        token: document.getElementById("conf-token").value
    };

    const resposta = await fetch("http://localhost:8080/api/usuarios/confirmar", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    alert(await resposta.text());

     if (resposta.ok) {
        // 🔥 Depois de confirmar, vai direto para o login
        mostrarTela("login");
    }
    
}

// ============================
// 🔹 Login
// ============================
async function login() {
    const payload = {
        email: document.getElementById("email").value.trim(),
        senha: document.getElementById("senha").value.trim()
    };

    const resposta = await fetch("http://localhost:8080/api/usuarios/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    if (!resposta.ok) return alert("Credenciais inválidas.");

    const dados = await resposta.json();

    if (dados.status !== "ok") return alert("Login inválido.");

    usuario = {
        nome: dados.nome,
        email: dados.email,
        tipo: dados.tipo
    };

    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));

    atualizarMenuLogado();

    if (usuario.tipo !== "ADMIN" && usuario.tipo !== "ADMINISTRADOR") {
        await carregarFavoritosUsuario();
    }

    voltar();
}

// ============================
// 🔹 Cadastro de mídia (ADMIN)
// ============================
async function cadastrarMidia() {
    window.alert("Cadastrando mídia...");
    const payload = {
        tipo: document.getElementById("midia-tipo").value,
        titulo: document.getElementById("midia-titulo").value.trim(),
        genero: document.getElementById("midia-genero").value.trim(),
        relevancia: document.getElementById("midia-relevancia").value.trim(),
        sinopse: document.getElementById("midia-sinopse").value.trim(),
        duracao: Number(document.getElementById("midia-duracao").value),
        ano: Number(document.getElementById("midia-ano").value),
        trailer: document.getElementById("midia-trailer").value.trim()
    };

    const resposta = await fetch("http://localhost:8080/api/midias/cadastrar", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    if (!resposta.ok) return alert("Erro ao cadastrar mídia!");

    alert("Mídia cadastrada com sucesso!");

    document.getElementById("midia-tipo").value = "";
    document.getElementById("midia-titulo").value = "";
    document.getElementById("midia-genero").value = "";
    document.getElementById("midia-relevancia").value = "";
    document.getElementById("midia-sinopse").value = "";
    document.getElementById("midia-duracao").value = "";
    document.getElementById("midia-ano").value = "";
    document.getElementById("midia-trailer").value = "";


    voltar();
}

// ============================
// 🔹 FAVORITOS — carregar do backend
// ============================
async function carregarFavoritosUsuario() {
    if (!usuario || usuario.tipo === "ADMIN" || usuario.tipo === "ADMINISTRADOR") return;

    const resposta = await fetch(
        `http://localhost:8080/api/favoritos/${usuario.email}`
    );

    if (resposta.ok) {
        const dados = await resposta.json();

        favoritosUsuario = [
            ...dados.filmes.map(f => f.id),
            ...dados.series.map(s => s.id)
        ];
    }
}

function isFavorito(id) {
    return favoritosUsuario.includes(id);
}

// ============================
// 🔹 Alternar Favorito (cliente)
// ============================
async function alternarFavorito(idMidia) {
    if (!usuario) return alert("Faça login para favoritar.");
    if (usuario.tipo === "ADMIN" || usuario.tipo === "ADMINISTRADOR") return;

    await fetch(
        `http://localhost:8080/api/favoritos/${usuario.email}/alternar?midiaId=${idMidia}`,
        { method: "POST" }
    );

    if (isFavorito(idMidia)) {
        favoritosUsuario = favoritosUsuario.filter(id => id !== idMidia);
    } else {
        favoritosUsuario.push(idMidia);
    }

    atualizarTextoBotaoFavorito(idMidia);

    // 🔥 Se estiver na tela de favoritos, remove card ao desfavoritar
    if (document.getElementById("tela-favoritos") &&
        !isFavorito(idMidia)) {
        const card = document.getElementById(`card-${idMidia}`);
        if (card) card.remove();
    }
}

// ============================
// 🔹 Atualizar texto do botão ❤️/🤍
// ============================
function atualizarTextoBotaoFavorito(id) {
    const botao = document.getElementById(`fav-btn-${id}`);
    if (!botao) return;

    botao.innerHTML = isFavorito(id) ? "❤️ Remover" : "🤍 Favoritar";
}

// ============================
// 🔹 Criar card
// ============================
function criarCard(m) {
    const botaoFavorito =
        usuario && usuario.tipo !== "ADMIN" && usuario.tipo !== "ADMINISTRADOR"
            ? `<button id="fav-btn-${m.id}" class="favorito-btn" onclick="alternarFavorito(${m.id})">
                    ${isFavorito(m.id) ? "❤️ Remover" : "🤍 Favoritar"}
               </button>`
            : "";

    return `
        <div class="card-midia" id="card-${m.id}">
            <h3>${m.titulo}</h3>
            <p><b>Gênero:</b> ${m.genero}</p>
            <p><b>Ano:</b> ${m.ano}</p>
            <p><b>Duração:</b> ${m.duracao} min</p>
            ${botaoFavorito}
        </div>
    `;
}

// ============================
// 🔹 Carregar FILMES
// ============================
async function carregarFilmes() {
    if (usuario && usuario.tipo !== "ADMIN") {
        await carregarFavoritosUsuario();
    }

    mostrarTela("visualizar");

    const div = document.getElementById("lista-midias");
    div.innerHTML = "<p>Carregando filmes...</p>";

    const resp = await fetch("http://localhost:8080/api/midias/filmes");
    if (!resp.ok) return div.innerHTML = "<p>Erro ao carregar filmes.</p>";

    const filmes = await resp.json();
    div.innerHTML = filmes.length === 0
        ? "<p>Nenhum filme encontrado.</p>"
        : filmes.map(criarCard).join("");
}

// ============================
// 🔹 Carregar SÉRIES
// ============================
async function carregarSeries() {
    if (usuario && usuario.tipo !== "ADMIN") {
        await carregarFavoritosUsuario();
    }

    mostrarTela("visualizar");

    const div = document.getElementById("lista-midias");
    div.innerHTML = "<p>Carregando séries...</p>";

    const resp = await fetch("http://localhost:8080/api/midias/series");
    if (!resp.ok) return div.innerHTML = "<p>Erro ao carregar séries.</p>";

    const series = await resp.json();
    div.innerHTML = series.length === 0
        ? "<p>Nenhuma série encontrada.</p>"
        : series.map(criarCard).join("");
}

// ============================
// 🔹 Carregar Favoritos
// ============================
async function carregarFavoritos() {

    if (usuario.tipo === "ADMIN" || usuario.tipo === "ADMINISTRADOR") {
        return alert("Administradores não possuem favoritos.");
    }

    mostrarTela("favoritos");

    const resp = await fetch(
        `http://localhost:8080/api/favoritos/${usuario.email}`
    );

    if (!resp.ok) {
        alert("Erro ao carregar favoritos.");
        return;
    }

    const dados = await resp.json();

    document.getElementById("fav-filmes").innerHTML =
        dados.filmes.length === 0
            ? "<p>Nenhum filme favoritado.</p>"
            : dados.filmes.map(criarCard).join("");

    document.getElementById("fav-series").innerHTML =
        dados.series.length === 0
            ? "<p>Nenhuma série favoritada.</p>"
            : dados.series.map(criarCard).join("");
}

function limparCampos() {

    // CADASTRO
    document.getElementById("cad-tipo").value = "";
    document.getElementById("cad-nome").value = "";
    document.getElementById("cad-nascimento").value = "";
    document.getElementById("cad-email").value = "";
    document.getElementById("cad-senha").value = "";
    document.getElementById("cad-confirma").value = "";
    document.getElementById("cad-cpf").value = "";
    document.getElementById("cad-cartao").value = "";
    document.getElementById("cad-validade").value = "";
    document.getElementById("cad-cvv").value = "";
    document.getElementById("cad-titular").value = "";
    document.getElementById("cadastro-cartao").classList.add("hidden");

    // LOGIN
    document.getElementById("email").value = "";
    document.getElementById("senha").value = "";

    // CONFIRMAR TOKEN
    document.getElementById("conf-email").value = "";
    document.getElementById("conf-token").value = "";
}

function mostrarTela(nome) {
    document.querySelectorAll(".tela").forEach(t => t.classList.add("hidden"));

    limparCampos(); // 🔥 limpa tudo antes de exibir a nova tela

    document.getElementById("tela-" + nome).classList.remove("hidden");
}
