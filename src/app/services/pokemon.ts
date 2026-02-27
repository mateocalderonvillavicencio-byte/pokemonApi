import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, switchMap, catchError, of } from 'rxjs';

// Interfaces para tipado (30 años de Pokémon - 1996-2026)
export interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other?: {
      'official-artwork'?: {
        front_default: string;
      }
    }
  };
  types: Array<{
    type: {
      name: string;
    }
  }>;
  height: number;
  weight: number;
  base_experience: number;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<{
    name: string;
    url: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private readonly API_URL = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) {}

  // Obtener lista de Pokémon con sus detalles completos
  getPokemonListWithDetails(limit: number = 151, offset: number = 0): Observable<Pokemon[]> {
    console.log('Obteniendo lista de Pokémon...');
    
    return this.http.get<PokemonListResponse>(`${this.API_URL}/pokemon?limit=${limit}&offset=${offset}`).pipe(
      switchMap(response => {
        console.log('Lista obtenida:', response.results.length, 'Pokémon');
        
        // Obtener solo los primeros 20 para prueba (evitar sobrecarga)
        const limitedResults = response.results.slice(0, 20);
        
        // Crear array de observables para obtener detalles de cada Pokémon
        const pokemonRequests = limitedResults.map(pokemon => 
          this.http.get<Pokemon>(pokemon.url).pipe(
            catchError(error => {
              console.error('Error cargando', pokemon.name, error);
              return of(null);
            })
          )
        );
        
        // Ejecutar todas las peticiones en paralelo
        return forkJoin(pokemonRequests);
      }),
      map(pokemonList => {
        // Filtrar los null (errores) y ordenar por ID
        const validPokemon = pokemonList.filter((p): p is Pokemon => p !== null);
        console.log('Pokémon cargados con éxito:', validPokemon.length);
        return validPokemon.sort((a, b) => a.id - b.id);
      }),
      catchError(error => {
        console.error('Error en la petición principal:', error);
        return of([]);
      })
    );
  }

  // Obtener un Pokémon por nombre o ID
  getPokemon(nameOrId: string | number): Observable<Pokemon | null> {
    return this.http.get<Pokemon>(`${this.API_URL}/pokemon/${nameOrId}`).pipe(
      catchError(error => {
        console.error('Error cargando Pokémon:', error);
        return of(null);
      })
    );
  }
}