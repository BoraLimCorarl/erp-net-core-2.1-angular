import {
    Component, AfterContentChecked,
    ViewEncapsulation, Injector, Input, Output,
    EventEmitter, ChangeDetectorRef 
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { unchangedTextChangeRange } from '../../../../node_modules/typescript';

@Component({
    selector: 'corarl-date-picker',
    template: `
        <input type="text" class="form-control"
            bsDatepicker
            [(ngModel)]="date"
            [required]="required"
            [name]="name"
            [minDate]="minDate"
            [attr.disabled]="disabled?'':null"
            [placeholder]="placeholder"
            (ngModelChange)="onDateChange()"            
            [bsConfig]="bsConfig"
            #dp="bsDatepicker">
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CorarlDatePickerComponent extends AppComponentBase implements AfterContentChecked {
    searchable: boolean = true;
    @Input() date: Date;
    @Input() disabled: boolean = false;
    @Input() placeholder: string = this.l('Date');
    @Input() name: string;
    @Input() minDate: Date = null;
    @Input() required: string;
    @Input() isValidate: boolean = false;
    @Output() dateChange: EventEmitter<any> = new EventEmitter<any>();
    
    constructor(injector: Injector, private cdref: ChangeDetectorRef ) {
        super(injector)
    }

    ngAfterContentChecked(): void  {
        //this.date = this.date != null ? this.date : new Date();
        this.cdref.detectChanges();
    }

    onDateChange(): void {

        if (!this.date) {
            this.dateChange.emit(undefined);
            return;
        }

        let getHour = new Date().getHours();
        let getMinute = new Date().getMinutes();
        let getSecond = new Date().getSeconds();
        this.date = new Date(this.date.getFullYear(), this.date.getMonth(), this.date.getDate(), getHour, getMinute, getSecond);//current date time
        this.dateChange.emit(this.date);
    }
    
}

