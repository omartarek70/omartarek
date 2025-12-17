import { Directive, ElementRef, HostBinding, OnInit } from '@angular/core';

@Directive({
  selector: '[revealOnScroll]'
})
export class RevealOnScrollDirective implements OnInit {

  @HostBinding('class.show') isVisible = false;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.isVisible = true;
          observer.unobserve(this.el.nativeElement);
        }
      });
    }, {
      threshold: 0.2
    });

    observer.observe(this.el.nativeElement);
  }
}
