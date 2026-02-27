import { Routes } from '@angular/router';
import { PokemonList } from '../app/components/pokemon-list/pokemon-list';

export const routes: Routes = [
  { path: '', component: PokemonList },
  { path: '**', redirectTo: '' }
];