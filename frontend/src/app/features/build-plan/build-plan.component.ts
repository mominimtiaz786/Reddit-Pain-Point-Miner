import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InsightsService } from '../../core/services/insights.service';
import { BuildPlanContent } from '../../core/models/insight.model';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-build-plan',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  template: `
    <div class="page-wrap">
      <app-logo />

      <div class="insight-header">
        <a class="back-btn" routerLink="/">← Back to ideas</a>
        <div class="insight-title">30-Day Build Plan</div>
        @if (cached) { <span class="cached-badge">Cached</span> }
      </div>

      @if (loading) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Generating your MVP roadmap...</p>
          <div class="loading-step">Planning tech stack, milestones &amp; customer acquisition...</div>
        </div>
      }

      @if (error) { <div class="error-box">{{ error }}</div> }

      @if (content && !loading) {
        <!-- Tech Stack -->
        <div class="insight-section">
          <div class="section-label">Recommended Tech Stack</div>
          <div class="tech-grid">
            <div class="tech-item">
              <div class="tech-label">Frontend</div>
              <div class="tech-val">{{ content.tech_stack?.frontend }}</div>
            </div>
            <div class="tech-item">
              <div class="tech-label">Backend</div>
              <div class="tech-val">{{ content.tech_stack?.backend }}</div>
            </div>
            <div class="tech-item">
              <div class="tech-label">Database</div>
              <div class="tech-val">{{ content.tech_stack?.database }}</div>
            </div>
            <div class="tech-item">
              <div class="tech-label">Hosting</div>
              <div class="tech-val">{{ content.tech_stack?.hosting }}</div>
            </div>
          </div>
          @if (content.tech_stack?.reasoning) {
            <p class="insight-text" style="font-size:13px;">{{ content.tech_stack?.reasoning }}</p>
          }
        </div>

        <!-- Week-by-week plan -->
        <div class="insight-section">
          <div class="section-label">Week-by-Week Milestones</div>
          @for (w of content.weeks; track w.week) {
            <div class="week-card">
              <div class="week-num">Week {{ w.week }}</div>
              <div class="week-theme">{{ w.theme }}</div>
              <ul class="list-items">
                @for (task of w.tasks; track task) { <li>{{ task }}</li> }
              </ul>
              <div class="week-milestone">✓ Milestone: {{ w.milestone }}</div>
            </div>
          }
        </div>

        <!-- First 10 Customers -->
        <div class="insight-section">
          <div class="section-label">Getting Your First 10 Customers</div>
          <div class="insight-card">
            <p class="insight-card-sub" style="margin-bottom:12px;">{{ content.first_customers?.strategy }}</p>

            @if (content.first_customers?.channels?.length) {
              <div class="section-label" style="margin-bottom:6px;">Channels</div>
              <div class="tags" style="margin-bottom:12px;">
                @for (ch of content.first_customers?.channels ?? []; track ch) {
                  <span class="tag tag-sub">{{ ch }}</span>
                }
              </div>
            }

            @if (content.first_customers?.week_by_week?.length) {
              <div class="section-label" style="margin-bottom:6px;">Action Plan</div>
              <ul class="list-items">
                @for (action of content.first_customers?.week_by_week ?? []; track action; let i = $index) {
                  <li><strong style="color:var(--purple);">Week {{ i + 1 }}:</strong> {{ action }}</li>
                }
              </ul>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class BuildPlanComponent implements OnInit {
  content: BuildPlanContent | null = null;
  loading = true;
  error = '';
  cached = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly insightsService: InsightsService,
  ) {}

  ngOnInit(): void {
    const uuid = this.route.snapshot.paramMap.get('uuid') || '';
    this.insightsService.getBuildPlan(uuid).subscribe({
      next: (res) => {
        this.cached = res.cached;
        this.content = this.parse(res.content);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Failed to load build plan. Please try again.';
        this.loading = false;
      },
    });
  }

  private parse(raw: string): BuildPlanContent | null {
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
