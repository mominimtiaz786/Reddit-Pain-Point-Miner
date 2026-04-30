import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InsightsService } from '../../core/services/insights.service';
import { DeepDiveContent } from '../../core/models/insight.model';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-deep-dive',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  template: `
    <div class="page-wrap">
      <app-logo />

      <div class="insight-header">
        <a class="back-btn" routerLink="/">← Back to ideas</a>
        <div class="insight-title">Deep Dive Analysis</div>
        @if (cached) { <span class="cached-badge">Cached</span> }
      </div>

      @if (loading) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Running deep dive analysis...</p>
          <div class="loading-step">Analyzing customer persona, pricing &amp; risks...</div>
        </div>
      }

      @if (error) { <div class="error-box">{{ error }}</div> }

      @if (content && !loading) {
        <!-- Summary -->
        <div class="insight-section">
          <div class="section-label">Summary</div>
          <p class="insight-text">{{ content.summary }}</p>
        </div>

        <!-- Customer Persona -->
        <div class="insight-section">
          <div class="section-label">Target Customer</div>
          <div class="insight-card">
            <div class="insight-card-title">{{ content.customer_persona?.title }}</div>
            <div class="insight-card-sub">{{ content.customer_persona?.description }}</div>
            <div class="tags">
              <span class="tag tag-comp">Pain: {{ content.customer_persona?.pain }}</span>
              <span class="tag tag-mon">Budget: {{ content.customer_persona?.budget }}</span>
            </div>
          </div>
        </div>

        <!-- Pricing Strategy -->
        <div class="insight-section">
          <div class="section-label">Pricing Strategy</div>
          <div class="insight-card">
            <div class="tags" style="margin-bottom:10px">
              <span class="tag tag-sub">{{ content.pricing_strategy?.model }}</span>
              <span class="tag tag-mon">{{ content.pricing_strategy?.recommended_price }}</span>
            </div>
            @for (tier of content.pricing_strategy?.tiers; track tier.name) {
              <div style="margin-bottom:10px; padding-bottom:10px; border-bottom: 1px solid var(--border);">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <strong style="color:var(--text); font-size:14px;">{{ tier.name }}</strong>
                  <span style="color:var(--purple); font-family:'DM Mono',monospace; font-size:13px;">{{ tier.price }}</span>
                </div>
                <ul class="list-items">
                  @for (f of tier.features; track f) { <li>{{ f }}</li> }
                </ul>
              </div>
            }
          </div>
        </div>

        <!-- Acquisition Channels -->
        <div class="insight-section">
          <div class="section-label">Acquisition Channels</div>
          @for (ch of content.acquisition_channels; track ch.channel) {
            <div class="insight-card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <div class="insight-card-title">{{ ch.channel }}</div>
                <span class="badge" [class]="'badge-' + ch.priority">{{ ch.priority }}</span>
              </div>
              <div class="insight-card-sub">{{ ch.tactic }}</div>
            </div>
          }
        </div>

        <!-- Risks -->
        <div class="insight-section">
          <div class="section-label">Key Risks</div>
          @for (r of content.risks; track r.risk) {
            <div class="insight-card">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
                <div class="insight-card-title" style="flex:1;">{{ r.risk }}</div>
                <span class="badge" [class]="'badge-' + r.severity" style="margin-left:10px;">{{ r.severity }}</span>
              </div>
              <div class="insight-card-sub">Mitigation: {{ r.mitigation }}</div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DeepDiveComponent implements OnInit {
  content: DeepDiveContent | null = null;
  loading = true;
  error = '';
  cached = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly insightsService: InsightsService,
  ) {}

  ngOnInit(): void {
    const uuid = this.route.snapshot.paramMap.get('uuid') || '';
    this.insightsService.getDeepDive(uuid).subscribe({
      next: (res) => {
        this.cached = res.cached;
        this.content = this.parse(res.content);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load deep dive. Please try again.';
        this.loading = false;
      },
    });
  }

  private parse(raw: string): DeepDiveContent | null {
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
