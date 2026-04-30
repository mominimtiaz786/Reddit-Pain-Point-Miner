import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InsightsService } from '../../core/services/insights.service';
import { CompetitorsContent } from '../../core/models/insight.model';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-competitors',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  template: `
    <div class="page-wrap">
      <app-logo />

      <div class="insight-header">
        <a class="back-btn" routerLink="/">← Back to ideas</a>
        <div class="insight-title">Competitor Analysis</div>
        @if (cached) { <span class="cached-badge">Cached</span> }
      </div>

      @if (loading) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Researching the competitive landscape...</p>
          <div class="loading-step">Finding current competitors &amp; analyzing weaknesses...</div>
        </div>
      }

      @if (error) { <div class="error-box">{{ error }}</div> }

      @if (content && !loading) {
        <!-- Market overview -->
        <div class="insight-section">
          <div class="section-label">Market Overview</div>
          <p class="insight-text">{{ content.market_overview }}</p>
        </div>

        <!-- Competitors -->
        <div class="insight-section">
          <div class="section-label">Competitors ({{ content.competitors?.length || 0 }} found)</div>
          @for (c of content.competitors; track c.name) {
            <div class="insight-card">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
                <div class="insight-card-title">{{ c.name }}</div>
                <span style="color:var(--purple); font-family:'DM Mono',monospace; font-size:13px;">{{ c.pricing }}</span>
              </div>
              <div class="insight-card-sub">{{ c.description }}</div>
              @if (c.url) {
                <div class="competitor-url">{{ c.url }}</div>
              }
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:10px;">
                <div>
                  <div class="section-label" style="margin-bottom:6px; color: var(--green);">Strengths</div>
                  <ul class="list-items strength-list">
                    @for (s of c.strengths; track s) { <li>{{ s }}</li> }
                  </ul>
                </div>
                <div>
                  <div class="section-label" style="margin-bottom:6px; color: var(--coral);">Weaknesses</div>
                  <ul class="list-items weakness-list">
                    @for (w of c.weaknesses; track w) { <li>{{ w }}</li> }
                  </ul>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Market gap & positioning -->
        <div class="insight-section">
          <div class="section-label">Market Gap</div>
          <div class="insight-card">
            <p class="insight-card-sub">{{ content.market_gap }}</p>
          </div>
        </div>

        <div class="insight-section">
          <div class="section-label">Positioning Strategy</div>
          <div class="insight-card">
            <p class="insight-card-sub">{{ content.positioning }}</p>
          </div>
        </div>
      }
    </div>
  `,
})
export class CompetitorsComponent implements OnInit {
  content: CompetitorsContent | null = null;
  loading = true;
  error = '';
  cached = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly insightsService: InsightsService,
  ) {}

  ngOnInit(): void {
    const uuid = this.route.snapshot.paramMap.get('uuid') || '';
    this.insightsService.getCompetitors(uuid).subscribe({
      next: (res) => {
        this.cached = res.cached;
        this.content = this.parse(res.content);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load competitor analysis. Please try again.';
        this.loading = false;
      },
    });
  }

  private parse(raw: string): CompetitorsContent | null {
    try {
      const text = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start === -1 || end === -1) return null;
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}
