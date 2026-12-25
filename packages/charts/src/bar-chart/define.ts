import { define } from '@kerno/core';
import { KBarChart } from './bar-chart.js';

define('k-bar-chart', KBarChart);

declare global {
  interface HTMLElementTagNameMap {
    'k-bar-chart': KBarChart;
  }
}
