import { Pipe, PipeTransform, Injector, Directive, OnInit, ElementRef, HostListener, Injectable } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Pipe({
  name: 'numberFilter'
})
export class NumberFilterPipe extends AppComponentBase implements PipeTransform {

    constructor(injector: Injector) {
        super(injector);
    }
    /**
     * Value for number
     * bool => boolean which is for display currency symbol
     * @param value
     * @param bool: currency display
     */
    transform(value: number, bool?: boolean, roundingNumber?: number): any {
        if (!value || value === undefined) value = 0;
        let positive = "";
        var tenantRoundingDigit = this.appSession.tenant.accountCycle.roundingDigit;
        
        let roundNumber = roundingNumber ? roundingNumber : tenantRoundingDigit;
        if (value < 0) {
            positive = "-";
        }
        var valueRounding = Number(value).toFixed(roundNumber);

        let array = valueRounding.toString().split(".");//convert number to array if it is decimal it will has 2 array 
        let number = array[0];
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
                prefix = "."+ Number(str).toFixed(roundNumber).toString().substring(2);
            } else {
                let str = "0." + array[1];
                prefix = "." + Number(str).toFixed(roundNumber).toString().substring(2);
            }
        }
        // is currency is apply 
        let currency = '';
        if (bool) {
            currency = " " + this.currency;
        }
        return positive + result + prefix + currency;
    }

}



@Pipe({
    name: 'costFormat'
})
export class CostFormatPipe extends AppComponentBase implements PipeTransform {

    constructor(injector: Injector) {
        super(injector);
    }
    /**
     * Value for number
     * bool => boolean which is for display currency symbol
     * @param value
     * @param bool: currency display
     */
    transform(value: number, bool?: boolean): any {
        if (!value || value === undefined) value = 0;
        let positive = "";
        let roundNumber = this.appSession.tenant.accountCycle.roundingDigitUnitCost;
        if (value < 0) {
            positive = "-";
        }
        var valueRounding = Number(value).toFixed(roundNumber);
        let array = valueRounding.toString().split(".");//convert number to array if it is decimal it will has 2 array 
        let number = array[0];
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
        return positive + result + prefix;
    }

}


//Sample Directive Format
@Directive({ selector: "[currencyFormatter]" })
export class CurrencyFormatterDirective implements OnInit {

    private el: HTMLInputElement;

    constructor(
        private elementRef: ElementRef
    ) {
        this.el = this.elementRef.nativeElement;
    }

    ngOnInit() {
        console.log(this.el.value);
    }

    @HostListener("focus", ["$event.target.value"])
    onFocus(value) {
        console.log('i am here.');
    }

    @HostListener("blur", ["$event.target.value"])
    onBlur(value) {
        console.log('i am leave now.');
    }

}
