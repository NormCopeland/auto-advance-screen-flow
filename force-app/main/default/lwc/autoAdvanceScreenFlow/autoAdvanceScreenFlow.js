import { LightningElement, api } from 'lwc';
import { FlowNavigationNextEvent } from 'lightning/flowSupport';
import loadingBar from '@salesforce/resourceUrl/loadingBar';

export default class AutoAdvanceScreenFlow extends LightningElement {
  @api showProgressBar;
  @api percentage = 0;
  @api progressLabel;
  @api waitTime = 1000;
  @api imageResourceName; // e.g., 'loadingBar' (default via meta xml)
  @api showLoadingImage; // optional image display
  @api imageAlignment; // left | center | right (default via meta xml)
  @api imageWidth; // e.g., 100, 100px, 50%
  @api imageHeight; // e.g., 24, 24px, 10%
  _scheduled = false;
  _timerId;

  renderedCallback() {
    if (this._scheduled) return;
    this._scheduled = true;
    const nextNavigationEvent = new FlowNavigationNextEvent();
    const delay = this.waitTime ?? 1000;
    this._timerId = window.setTimeout(() => {
      this.dispatchEvent(nextNavigationEvent);
    }, delay);
  }

  disconnectedCallback() {
    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = undefined;
    }
  }

  get imageUrl() {
    // Fallback to 'loadingBar' if not provided; strip common extension suffixes from name
    const raw = (this.imageResourceName && this.imageResourceName.trim()) || 'loadingBar';
    const name = raw.replace(/\.(gif|png|jpg|jpeg|svg)$/i, '');
    if (name.toLowerCase() === 'loadingbar') {
      return loadingBar;
    }
    // Best-effort dynamic resource path by name; works for single-file resources
    return `/resource/${name}`;
  }

  get imageWrapperClass() {
    const align = (this.imageAlignment || 'center').toLowerCase();
    switch (align) {
      case 'left':
        return 'slds-m-top_small slds-text-align_left';
      case 'right':
        return 'slds-m-top_small slds-text-align_right';
      case 'center':
      default:
        return 'slds-m-top_small slds-text-align_center';
    }
  }

  get imageStyle() {
    const width = this._normalizeSize(this.imageWidth);
    const height = this._normalizeSize(this.imageHeight);
    const parts = [];
    if (width) parts.push(`width: ${width};`);
    if (height) parts.push(`height: ${height};`);
    return parts.length ? parts.join(' ') : null;
  }

  _normalizeSize(val) {
    if (val === null || val === undefined) return '';
    const v = String(val).trim();
    if (!v) return '';
    // If numeric, default to px
    if (/^\d+$/.test(v)) return `${v}px`;
    // Allow common CSS units and percentages
    if (/^\d+(\.\d+)?(px|rem|em|vh|vw|%)$/i.test(v)) return v;
    return v; // fallback: pass-through
  }
}