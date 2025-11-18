import {
    Component, ElementRef, ViewChild, Injector, Input, EventEmitter, Output
} from '@angular/core';

import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'header-modal',
    template: `<div class="modal-header">
                    <h4 class="header-modal-title">
                        <span>{{l(title)}}</span>
                    </h4>
                    <button type="button" (click)="close()" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">×</span>
                    </button>
                </div>`
})
export class HeaderModalComponent extends AppComponentBase{

    @ViewChild('headerModal') taxComboboxElement: ElementRef;    
    @Input() title: string;

    @Output() cancel: EventEmitter<any> = new EventEmitter<any>();
    constructor(injector: Injector) {
        super(injector)
    }
    

    public close(): void {
        this.cancel.emit();
    }


}

