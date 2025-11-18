import { Component, OnInit, Input, Output, EventEmitter, Injector } from '@angular/core';
import { switchMap, debounceTime, tap, finalize, expand } from 'rxjs/operators';
import { createUTCDate } from 'ngx-bootstrap/chronos/create/date-from-array';
import { Observable, observable, Scheduler, concat } from 'rxjs'
import { AppComponentBase } from '@shared/common/app-component-base';
import { setTimeout } from 'timers';
import { Event } from '@angular/router';

export class NumberInputFormat {
    static readonly General: string = "General";
    static readonly Number: string = "Number";
    static readonly Percentage: string = "Percentage";
	static readonly NegativeNumber: string = "NegativeNumber";
}

@Component({
    selector: 'number-input',
    template: `
        <input
           [id]="id"
           [name]="id"
           [attr.name]="id"
           type="text"
           [required]="required"
           [minlength]="minLength"
           [maxlength]="maxLength"
           [placeholder]="placeholder"
           [(ngModel)]="isFocus || displayValue == undefined ? value : displayValue"
           (ngModelChange)="valueChange.emit($event)"           
           (keypress)="onKeypress($event)"
           (focus)="getValue($event)"
           (blur)="changeDislayValue($event)"
           [ngStyle]="style"
           [readonly]="readonly">
    `,
})
export class NumberInputComponent extends AppComponentBase implements OnInit {
        
    constructor(
        injector: Injector)
    {
        super(injector);
    }

    ngOnInit() {

        let numberInput = document.getElementById(this.id) as HTMLInputElement;
        if (numberInput) {
            numberInput.addEventListener("wheel", function (event) {
                event.preventDefault();
            }, {
                passive: false
            });
        }
       
        this.setDisplayValue();
    }

    isFocus: boolean = false;
    
    @Input() id: string = 'numberInput';
    @Input() required: boolean = false;
    @Input() placeholder: string;
    @Input() showLable: boolean = true;
    @Input() readonly: boolean = false;
    @Input() style: any = {};

    private _value: number;
    @Input()
    get value(): number { return this._value; }
    set value(val: number) { this._value = val; this.setDisplayValue(); }

    @Output() valueChange: EventEmitter<number> = new EventEmitter<number>();
    @Input() textRight: boolean = false;
    @Input() format: string = NumberInputFormat.General;
    private _decimalDigit: number = 0;
    @Input()
    get decimalDigit(): number { return this._decimalDigit; }
    set decimalDigit(val: number) { this._decimalDigit = val < 0 ? 0 : val; }
    private _minLength: number = 0;
    @Input()
    get minLength(): number { return this._minLength; }
    set minLength(val: number) { this._minLength = val < 0 ? 0 : val; }

    private _maxLength: number = 255;
    @Input()
    get maxLength(): number { return this._maxLength; }
    set maxLength(val: number) { this._maxLength = val < 0 ? 0 : val; }

    displayValue: string;
    private setDisplayValue() {
        if (this.value == undefined) return;

        let value = +this.value;
       
        if (this.format == NumberInputFormat.Number) {
            this.displayValue = this.format_Number(value, this.decimalDigit);
        }
		if (this.format == NumberInputFormat.NegativeNumber) {
            this.displayValue = "- " + this.format_Number(value ? value : 0, this.decimalDigit);
        }
        else if (this.format == NumberInputFormat.Percentage) {
            this.displayValue = this.format_Number(value, this.decimalDigit) + "%";
        }
    }

    getValue(e: Event) {
        this.isFocus = true;
    }
    changeDislayValue(e: Event) {       
        this.isFocus = false;
        this.setDisplayValue();
    }

    onKeypress(e: KeyboardEvent) {
       
        let allowKeys = "0|1|2|3|4|5|6|7|8|9|.|Backspace|Delete|Tab|Enter".split('|');
        if (allowKeys.indexOf(e.key) < 0 && e.preventDefault) {
            e.preventDefault();
            e.returnValue = false;
            return false;
        }

        //check decimal point
        let input = e.target as HTMLInputElement;
        let value = input.value == undefined ? '' : input.value.toString();
        if (e.key === '.' && (value == '' || value.indexOf(e.key) >= 0 || this.decimalDigit == 0) && e.preventDefault) {
            e.preventDefault();
            e.returnValue = false;
            return false;
        }
       
        //check digit
        let values = value.split('.');
        if (values.length > 1 && values[1].length >= this.decimalDigit && e.preventDefault && e.key != 'Backspace' && e.key != 'Delete' && e.key != 'Tab' && e.key != 'Enter') {
            e.preventDefault();
            e.returnValue = false;
            return false;
        }
    }
    
}
