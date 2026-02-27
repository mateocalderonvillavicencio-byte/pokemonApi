import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonService, Pokemon } from '../../services/pokemon';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pokemon-list.html',
  styleUrls: ['./pokemon-list.css']
})
export class PokemonList implements OnInit {
  pokemonList: Pokemon[] = [];
  loading = true;
  error = '';

  anniversaryMessage = '🎉 ¡Celebrando 30 años de Pokémon! 🎉';

  constructor(
    private pokemonService: PokemonService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('Componente iniciado');
    this.loadPokemon();
  }

  loadPokemon(): void {
    console.log('Iniciando carga de Pokémon...');
    this.loading = true;
    this.error = '';
    
    this.pokemonService.getPokemonListWithDetails(20).subscribe({
      next: (pokemon) => {
        console.log('Respuesta recibida en next:', pokemon);
        this.pokemonList = pokemon;
        this.loading = false;
        
        // Forzar detección de cambios
        this.cdr.detectChanges();
        
        console.log('Loading ahora es:', this.loading);
        console.log('PokemonList tiene:', this.pokemonList.length, 'elementos');
        
        if (pokemon.length === 0) {
          this.error = 'No se pudieron cargar los Pokémon.';
        }
      },
      error: (err) => {
        console.error('Error en el componente:', err);
        this.error = 'Error al cargar: ' + (err.message || 'Error desconocido');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      fire: '#F08030',
      water: '#6890F0',
      grass: '#78C850',
      electric: '#F8D030',
      psychic: '#F85888',
      ice: '#98D8D8',
      dragon: '#7038F8',
      dark: '#705848',
      fairy: '#EE99AC',
      normal: '#A8A878',
      fighting: '#C03028',
      flying: '#A890F0',
      poison: '#A040A0',
      ground: '#E0C068',
      rock: '#B8A038',
      bug: '#A8B820',
      ghost: '#705898',
      steel: '#B8B8D0'
    };
    return colors[type] || '#68A090';
  }
}