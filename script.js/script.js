// IDs dos Pokémon de Unova (da #494 a #649 na Pokédex Nacional)
const unovaPokemonIds = Array.from({ length: 156 }, (_, i) => i + 494);

const pokemonContainer = document.getElementById("pokemonContainer");
const searchInput = document.getElementById("search");

// Carrega todos os Pokémon de Unova
async function fetchUnovaPokemon() {
    pokemonContainer.innerHTML = "<p>Carregando...</p>";
    
    try {
        for (const id of unovaPokemonIds) {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            const data = await response.json();
            createPokemonCard(data);
        }
    } catch (error) {
        console.error("Erro ao buscar Pokémon:", error);
        pokemonContainer.innerHTML = "<p>Erro ao carregar Pokémon. Recarregue a página.</p>";
    }
}

// Cria um card para cada Pokémon
function createPokemonCard(pokemon) {
    const card = document.createElement("div");
    card.className = "pokemon-card";
    card.addEventListener("click", () => openModal(pokemon));
    
    const types = pokemon.types.map(type => type.type.name).join(", ");
    
    card.innerHTML = `
        <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" />
        <h3>${pokemon.name.toUpperCase()}</h3>
        <p>Nº ${pokemon.id}</p>
        <p>Tipo: ${types}</p>
    `;
    
    pokemonContainer.appendChild(card);
}

// Filtra Pokémon ao digitar no search
searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const cards = document.querySelectorAll(".pokemon-card");
    
    cards.forEach(card => {
        const name = card.querySelector("h3").textContent.toLowerCase();
        if (name.includes(searchTerm)) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
});

// Função para abrir o modal com detalhes
async function openModal(pokemon) {
    const modal = document.getElementById("pokemonModal");
    const modalName = document.getElementById("modalName");
    const modalNumber = document.getElementById("modalNumber");
    const modalImage = document.getElementById("modalImage");
    const modalTypes = document.getElementById("modalTypes");
    const modalStats = document.getElementById("modalStats");
    const modalDesc = document.getElementById("modalDesc");

    // Preenche dados básicos
    modalName.textContent = pokemon.name.toUpperCase();
    modalNumber.textContent = `Nº ${pokemon.id}`;
    modalImage.src = pokemon.sprites.other["official-artwork"].front_default || pokemon.sprites.front_default;

    // Limpa conteúdos anteriores
    modalTypes.innerHTML = "";
    modalStats.innerHTML = "";
    modalDesc.textContent = "Carregando...";

    // Adiciona tipos com badges coloridos
    pokemon.types.forEach(type => {
        const typeSpan = document.createElement("span");
        typeSpan.className = `type-${type.type.name}`;
        typeSpan.textContent = type.type.name;
        modalTypes.appendChild(typeSpan);
    });

    // Adiciona estatísticas com barras de progresso
    pokemon.stats.forEach(stat => {
        const statItem = document.createElement("li");
        statItem.innerHTML = `
            <span>${stat.stat.name.replace("-", " ").toUpperCase()}</span>
            <span>${stat.base_stat}</span>
            <progress value="${stat.base_stat}" max="255"></progress>
        `;
        modalStats.appendChild(statItem);
    });

    // Busca descrição em português
    try {
        const speciesResponse = await fetch(pokemon.species.url);
        const speciesData = await speciesResponse.json();
        
        const description = speciesData.flavor_text_entries.find(
            entry => entry.language.name === "pt"
        ) || speciesData.flavor_text_entries.find(
            entry => entry.language.name === "en"
        );
        
        modalDesc.textContent = description ? 
            description.flavor_text.replace(/\f/g, " ") : 
            "Descrição não disponível.";
    } catch (error) {
        console.error("Erro ao buscar descrição:", error);
        modalDesc.textContent = "Erro ao carregar descrição.";
    }

    // Exibe o modal
    modal.style.display = "block";

    // Fecha o modal ao clicar no X
    document.querySelector(".close").onclick = () => {
        modal.style.display = "none";
    };

    // Fecha o modal ao clicar fora
    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    };
}

// Tema Escuro
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const icon = document.querySelector('.theme-toggle');
    icon.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
}
// Inicia a Pokédex
fetchUnovaPokemon();