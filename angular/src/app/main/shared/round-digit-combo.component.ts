import {
    Component, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter, OnInit
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'round-digit-combo',
    template: `
        <ng-select [items]="roundDigits"
                   [clearable]="false"
                   [disabled]="disabled"
                   [(ngModel)]="roundModel"
                   (change)="selectedChange.emit(this.roundModel)">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class RoundDigitComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('accountTypeCombobox') accountTypeComboboxElement: ElementRef;

    roundDigits = [1, 2, 3, 4, 5, 6];
    @Input() roundModel: any;
    @Input() disabled: boolean;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    constructor(injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
    }

    //selectedChange() {
    //    this.selectedChange.emit(this.roundModel);        
    //}
}

