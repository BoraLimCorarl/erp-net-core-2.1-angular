import { Directive, Output, EventEmitter, Input, SimpleChange } from '@angular/core';

@Directive({
    selector: '[ngInit]'
})
export class NgInit {

    @Output() ngInit: EventEmitter<any> = new EventEmitter<any>();
    constructor() { }
    ngOnInit() {
        this.ngInit.emit();
    }

}
