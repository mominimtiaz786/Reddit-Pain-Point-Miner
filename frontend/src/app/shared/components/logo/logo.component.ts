import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="logo-row" routerLink="/" style="cursor:pointer">
      <div class="logo-icon">
        <svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="9" cy="9" r="7" stroke="#a78bfa" stroke-width="1.5"/>
          <path d="M6 9.5c.5.8 1.3 1.3 3 1.3s2.5-.5 3-1.3" stroke="#a78bfa" stroke-width="1.3" stroke-linecap="round"/>
          <circle cx="6.5" cy="7.5" r="1" fill="#a78bfa"/>
          <circle cx="11.5" cy="7.5" r="1" fill="#a78bfa"/>
          <path d="M13.5 5.5l1.5-1.5M4.5 5.5L3 4" stroke="#a78bfa" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="logo-text">Reddit <span>Pain Point</span> Miner</div>
    </div>
  `,
})
export class LogoComponent {}
