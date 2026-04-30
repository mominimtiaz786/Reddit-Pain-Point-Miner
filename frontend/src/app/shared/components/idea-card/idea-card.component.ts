import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Idea } from '../../../core/models/idea.model';

@Component({
  selector: 'app-idea-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './idea-card.component.html',
})
export class IdeaCardComponent {
  @Input({ required: true }) idea!: Idea;

  get scoreClass(): string {
    return this.idea.score >= 75 ? 'score-high' : this.idea.score >= 50 ? 'score-mid' : 'score-low';
  }
}
