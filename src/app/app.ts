import { Component, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FavoritosDrawer } from './core/components/favoritos-drawer/favoritos-drawer';
import { Footer } from './shared/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Footer, FavoritosDrawer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly router = inject(Router);
  readonly esconderFooter = signal(false);

  ngOnInit(): void {
    if (typeof document !== 'undefined') {
      document.body.classList.add('loaded');
    }

    const atualizarVisibilidadeFooter = (url: string) => {
      this.esconderFooter.set(url.startsWith('/admin'));
    };

    atualizarVisibilidadeFooter(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => atualizarVisibilidadeFooter(event.urlAfterRedirects));
  }
}
