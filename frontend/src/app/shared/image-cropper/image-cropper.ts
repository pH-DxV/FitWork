import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, signal } from '@angular/core';

@Component({
  selector: 'app-image-cropper',
  standalone: true,
  templateUrl: './image-cropper.html',
})
export class ImageCropper implements OnChanges {
  @Input({ required: true }) file!: File;
  @Input() aspectRatio = 1;
  @Input() targetWidth = 800;
  @Input() targetHeight = 800;
  @Input() idealHint = 'Sugestão ideal: 800 × 800 px (proporção 1:1)';

  @Output() confirmed = new EventEmitter<{ file: File; previewUrl: string }>();
  @Output() cancelled = new EventEmitter<void>();

  @ViewChild('previewCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  zoom = signal(1);
  offsetX = signal(0);
  offsetY = signal(0);
  carregando = signal(true);

  private img = new Image();
  private arrastando = false;
  private ultimoX = 0;
  private ultimoY = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file'] && this.file) {
      this.carregarArquivo(this.file);
    }
  }

  private carregarArquivo(arquivo: File): void {
    this.carregando.set(true);
    this.zoom.set(1);
    this.offsetX.set(0);
    this.offsetY.set(0);

    const reader = new FileReader();
    reader.onload = () => {
      this.img = new Image();
      this.img.onload = () => {
        this.carregando.set(false);
        this.desenhar();
      };
      this.img.src = reader.result as string;
    };
    reader.readAsDataURL(arquivo);
  }

  onZoomChange(valor: number): void {
    this.zoom.set(valor);
    this.desenhar();
  }

  onOffsetXChange(valor: number): void {
    this.offsetX.set(valor);
    this.desenhar();
  }

  onOffsetYChange(valor: number): void {
    this.offsetY.set(valor);
    this.desenhar();
  }

  iniciarArraste(e: MouseEvent): void {
    this.arrastando = true;
    this.ultimoX = e.clientX;
    this.ultimoY = e.clientY;
  }

  moverArraste(e: MouseEvent): void {
    if (!this.arrastando) return;
    const dx = e.clientX - this.ultimoX;
    const dy = e.clientY - this.ultimoY;
    this.ultimoX = e.clientX;
    this.ultimoY = e.clientY;
    this.offsetX.update((v) => Math.max(-250, Math.min(250, v + dx)));
    this.offsetY.update((v) => Math.max(-250, Math.min(250, v + dy)));
    this.desenhar();
  }

  finalizarArraste(): void {
    this.arrastando = false;
  }

  private desenhar(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas || !this.img.width || !this.img.height) return;

    const previewW = this.aspectRatio >= 2 ? 640 : 320;
    const previewH = Math.round(previewW / this.aspectRatio);
    canvas.width = previewW;
    canvas.height = previewH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.renderizarNoContexto(ctx, previewW, previewH, 1);
  }

  private renderizarNoContexto(ctx: CanvasRenderingContext2D, w: number, h: number, escalaOffset: number): void {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const baseScale = Math.max(w / this.img.width, h / this.img.height);
    const scale = baseScale * this.zoom();
    const drawW = this.img.width * scale;
    const drawH = this.img.height * scale;

    const x = (w - drawW) / 2 + this.offsetX() * escalaOffset;
    const y = (h - drawH) / 2 + this.offsetY() * escalaOffset;
    ctx.drawImage(this.img, x, y, drawW, drawH);
  }

  confirmarCorte(): void {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = this.targetWidth;
    outCanvas.height = this.targetHeight;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const previewW = this.aspectRatio >= 2 ? 640 : 320;
    const escala = this.targetWidth / previewW;
    this.renderizarNoContexto(ctx, this.targetWidth, this.targetHeight, escala);

    const tipo = this.file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const extensao = tipo === 'image/png' ? 'png' : 'jpg';
    const nomeBase = this.file.name.replace(/\.[^.]+$/, '');
    const previewUrl = outCanvas.toDataURL(tipo, 0.92);

    outCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const arquivoCortado = new File([blob], `${nomeBase}-crop.${extensao}`, { type: tipo });
        this.confirmed.emit({ file: arquivoCortado, previewUrl });
      },
      tipo,
      0.92,
    );
  }
}
