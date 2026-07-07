export interface MoveDetails {
  name: string;
  power: number;
}

export interface Pokemon {
  id: number;
  name: string;
  hp: number;
  maxHp: number;
  frontSprite: string;
  backSprite: string;
  type: string;
  activeMove: MoveDetails;
}

const MOCK_POKEMON = [
  {
    id: 25,
    name: "pikachu",
    type: "electric",
    hp: 35,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/25.png",
    moves: [
      { name: "thunderbolt", power: 90 },
      { name: "quick attack", power: 40 },
      { name: "thunder shock", power: 40 },
      { name: "iron tail", power: 100 }
    ]
  },
  {
    id: 6,
    name: "charizard",
    type: "fire",
    hp: 78,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/6.png",
    moves: [
      { name: "flamethrower", power: 90 },
      { name: "fire spin", power: 60 },
      { name: "slash", power: 70 },
      { name: "heat wave", power: 95 }
    ]
  },
  {
    id: 9,
    name: "blastoise",
    type: "water",
    hp: 79,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/9.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/9.png",
    moves: [
      { name: "hydro pump", power: 110 },
      { name: "surf", power: 90 },
      { name: "bite", power: 60 },
      { name: "water gun", power: 40 }
    ]
  },
  {
    id: 1,
    name: "bulbasaur",
    type: "grass",
    hp: 45,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png",
    moves: [
      { name: "tackle", power: 40 },
      { name: "vine whip", power: 45 },
      { name: "razor leaf", power: 55 },
      { name: "solar beam", power: 120 }
    ]
  },
  {
    id: 50,
    name: "diglett",
    type: "ground",
    hp: 10,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/50.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/50.png",
    moves: [
      { name: "scratch", power: 40 },
      { name: "slash", power: 70 },
      { name: "earthquake", power: 100 },
      { name: "mud slap", power: 20 }
    ]
  },
  {
    id: 16,
    name: "pidgey",
    type: "normal",
    hp: 40,
    frontSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/16.png",
    backSprite: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/16.png",
    moves: [
      { name: "tackle", power: 40 },
      { name: "gust", power: 40 },
      { name: "quick attack", power: 40 },
      { name: "razor wind", power: 80 }
    ]
  }
];

function getRandomMockPokemon(): Pokemon {
  const mock = MOCK_POKEMON[Math.floor(Math.random() * MOCK_POKEMON.length)];
  const move = mock.moves[Math.floor(Math.random() * mock.moves.length)];
  return {
    id: mock.id,
    name: mock.name,
    hp: mock.hp,
    maxHp: mock.hp,
    frontSprite: mock.frontSprite,
    backSprite: mock.backSprite,
    type: mock.type,
    activeMove: {
      name: move.name,
      power: move.power
    }
  };
}

// Fetch details for a specific move
export async function fetchMoveDetails(moveUrl: string): Promise<MoveDetails> {
  try {
    const response = await fetch(moveUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch move details`);
    }
    const data = await response.json();
    return {
      name: data.name,
      power: data.power !== null && data.power !== undefined ? data.power : 40,
    };
  } catch (error) {
    console.error("Error fetching move details, returning fallback power:", error);
    return {
      name: "tackle",
      power: 40,
    };
  }
}

// Fetch a random Pokemon by ID (falls back to local mock data on network errors)
export async function fetchRandomPokemon(): Promise<Pokemon> {
  // Gen 1 range
  const randomId = Math.floor(Math.random() * 151) + 1;
  const url = `https://pokeapi.co/api/v2/pokemon/${randomId}`;
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 seconds timeout

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Failed response status ${response.status}`);
    }
    const data = await response.json();

    const name = data.name;
    const hp = data.stats[0]?.base_stat || 50;
    const frontSprite = data.sprites?.front_default || '';
    const backSprite = data.sprites?.back_default || frontSprite;
    const type = data.types[0]?.type?.name || 'normal';
    const moves = data.moves || [];

    if (moves.length === 0) {
      return {
        id: randomId,
        name,
        hp,
        maxHp: hp,
        frontSprite,
        backSprite,
        type,
        activeMove: { name: 'tackle', power: 40 }
      };
    }

    // Attempt to select a move with power (try up to 3 times)
    let selectedMove = moves[Math.floor(Math.random() * moves.length)];
    let moveDetails: MoveDetails = { name: '', power: 0 };
    let attempts = 0;

    while (attempts < 3) {
      const moveUrl = selectedMove.move.url;
      const details = await fetchMoveDetails(moveUrl);
      
      if (details.power > 0) {
        moveDetails = details;
        break;
      }
      
      selectedMove = moves[Math.floor(Math.random() * moves.length)];
      attempts++;
    }

    if (moveDetails.power === 0) {
      const moveUrl = selectedMove.move.url;
      moveDetails = await fetchMoveDetails(moveUrl);
    }

    return {
      id: randomId,
      name,
      hp,
      maxHp: hp,
      frontSprite,
      backSprite,
      type,
      activeMove: {
        name: moveDetails.name.replace('-', ' '),
        power: moveDetails.power
      }
    };
  } catch (error) {
    console.warn("API fetch error, falling back to local mock data:", error);
    return getRandomMockPokemon();
  }
}
