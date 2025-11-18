import {
    Component, ViewEncapsulation, Injector, Input, Output,
    EventEmitter,

    OnInit
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import createNumberMask from 'text-mask-addons/dist/createNumberMask';

@Component({
    selector: 'corarl-input-number',
    template: `
        <input [textMask]="{mask: mask}"
               [ngClass]="className"
               class="form-control"
               [name]="name"
               [required]="required"
               [ngStyle]="corarlNgStyle"
               [disabled]="disabled"
               [(ngModel)]="corarlModel"
               [placeholder]="placeholder"
               (change)="lostFocus()"
               (keyup)="keyup.emit($event)"
               (ngModelChange)="onChange($event)"
               type="text"/>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CorarlInputNumberComponent extends AppComponentBase implements OnInit {
    @Input() isMultiple: boolean = false;
    searchable: boolean = true;
    accountTypeLists: Array<any>;
    
    @Input() corarlModel: any;
    @Input() name: string;
    @Input() placeholder: string;
    @Input() className: string;
    @Input() corarlNgStyle: string;
    @Input() required: boolean;
    @Input() disabled: boolean;
    @Output() corarlModelChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() corarlOnChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() keyup: EventEmitter<any> = new EventEmitter<any>();
    @Input() useCostRounding: boolean = false;
    @Input() allowNegative: boolean = true;

    roundingDigits: number = 2;

    public mask = this.initMask.bind(this);
    constructor(injector: Injector) {
        super(injector);        
    }

    ngOnInit() {
        this.roundingDigits = this.useCostRounding ? this.roundingDigitUnitCost : this.roundingDigit;        
    }

    initMask(rawValue: string): any {
        let numberMask = createNumberMask({
            prefix: '',
            includeThousandsSeparator: true,
            allowDecimal: true,
            requireDecimal: true,
            decimalLimit: this.roundingDigits,
            allowNegative: this.allowNegative,
            allowLeadingZeroes: false
        });
        let mask = numberMask(rawValue);

        //let decimalsRegex = /\.([0-9]{1,2}|^-?)/;
        //let result = decimalsRegex.exec(rawValue);

        let result = rawValue.split(".");
        // In case there is only one decimal
        let numZerosToAdd = 0;
        if (result[1]) {
            numZerosToAdd = this.roundingDigits - result[1].length;
        } else if (!result[1] && result[1] != "") {
            numZerosToAdd = this.roundingDigits;
        }
        //if (result && result[1] && result[1].length < numDecimals)
        //    numZerosToAdd = numDecimals - result[1].length;
        ////else if (!result[1] && result[1] != "")
        //else if (result[1] != "")
        //    numZerosToAdd = numDecimals;

        for (let i = 0; i < numZerosToAdd; i++)
            mask.push('0');

        return mask;
    }


    getFormatNumber(): string {
        let thousand_separator = '';
        switch (this.numberFormat) {//get numberFormat from appp session for comma, dot or space
            case "comma": {
                thousand_separator = ',';
                break;
            }
            case "dot": {
                thousand_separator = '.';
                break;
            }
            case "space": {
                thousand_separator = ' ';
                break;
            }
            default:
                thousand_separator = ',';
        };
        return thousand_separator;
    }

    // custom format value of input display 
    lostFocus() {
        let value = this.corarlModel;
        value = String(value).replace(/,/g, '').replace(/_/g, '');
        if (!isNaN(Number(value))) {
            value = Number(value);
        } else {
            value = value;
        }
        let array = value.toString().split(".");
        let positive = "";
        if (value < 0) {
            positive = "-";
        }

        let roundNumber = this.useCostRounding ? this.roundingDigitUnitCost : this.roundingDigit;
        let thousand_separator = this.getFormatNumber();
        let number = array[0];
        let reverse = number.toString().split('').reverse().join('');
        let thousands = reverse.match(/\d{1,3}/g);

        let result = thousands.join(thousand_separator).split('').reverse().join('');

        let prefix = '';
        if (Number.isInteger(value)) {// default if integer set .00
            var numberPrefix = 0;
            prefix = "." + numberPrefix.toFixed(roundNumber).toString().substring(2);
        } else {
            if (array.length > 1 && array[1].length == 1) {
                let str = "0." + array[1];
                prefix = "." + Number(str).toFixed(roundNumber).toString().substring(2);
            } else {
                let str = "0." + array[1];
                prefix = "." + Number(str).toFixed(roundNumber).toString().substring(2);
            }
        }
        this.corarlModel = positive + result + prefix;
        this.corarlOnChange.emit();
    }

    onChange($event) {
        let value = $event;
        value = value.replace(/,/g, '').replace(/_/g, '');
        if (!isNaN(Number(value))){
            this.corarlModelChange.emit(Number(value));
        } else {
            this.corarlModelChange.emit(value);
        }
    }

}

