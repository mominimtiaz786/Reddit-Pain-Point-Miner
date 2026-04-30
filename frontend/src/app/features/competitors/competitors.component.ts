import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InsightsService } from '../../core/services/insights.service';
import { CompetitorsContent } from '../../core/models/insight.model';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-competitors',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  templateUrl: './competitors.component.html',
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
