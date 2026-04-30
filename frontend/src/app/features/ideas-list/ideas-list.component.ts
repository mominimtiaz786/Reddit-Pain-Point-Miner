import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IdeasService } from '../../core/services/ideas.service';
import { Idea } from '../../core/models/idea.model';
import { IdeaCardComponent } from '../../shared/components/idea-card/idea-card.component';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
  selector: 'app-ideas-list',
  standalone: true,
  imports: [FormsModule, IdeaCardComponent, LogoComponent],
  templateUrl: './ideas-list.component.html',
})
export class IdeasListComponent implements OnInit {
  niche = '';
  ideas: Idea[] = [];
  filtered: Idea[] = [];
  loading = false;
  error = '';
  loadingStep = '';

  filterType = 'all';
  filterComp = 'all';
  filterEffort = 'all';

  readonly steps = [
    'Analyzing subreddit threads...',
    'Extracting recurring complaints & frustrations...',
    'Scoring ideas by profitability signals...',
    'Estimating market size & competition...',
  ];
  private stepInterval?: ReturnType<typeof setInterval>;

  constructor(private readonly ideasService: IdeasService) {}

  ngOnInit(): void {}

  get avgScore(): number {
    if (!this.filtered.length) return 0;
    return Math.round(this.filtered.reduce((a, b) => a + (b.score || 0), 0) / this.filtered.length);
  }

  get highCount(): number {
    return this.filtered.filter(i => i.score >= 75).length;
  }

  mine(): void {
    const niche = this.niche.trim();
    if (!niche || this.loading) return;

    this.loading = true;
    this.error = '';
    this.ideas = [];
    this.filtered = [];
    this.loadingStep = this.steps[0];

    let si = 0;
    this.stepInterval = setInterval(() => {
      si = (si + 1) % this.steps.length;
      this.loadingStep = this.steps[si];
    }, 2200);

    this.ideasService.mine(niche).subscribe({
      next: (ideas) => {
        clearInterval(this.stepInterval);
        this.ideas = ideas.sort((a, b) => b.score - a.score);
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        clearInterval(this.stepInterval);
        this.error = err?.error?.message || 'Something went wrong. Please try again.';
        this.loading = false;
      },
    });
  }

  applyFilters(): void {
    this.filtered = this.ideas.filter(idea => {
      if (this.filterType !== 'all' && idea.appType?.toLowerCase() !== this.filterType) return false;
      if (this.filterComp !== 'all' && idea.competition?.toLowerCase() !== this.filterComp) return false;
      if (this.filterEffort !== 'all' && idea.buildEffort?.toLowerCase() !== this.filterEffort) return false;
      return true;
    });
  }

  setNiche(val: string): void {
    this.niche = val;
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter') this.mine();
  }
}
