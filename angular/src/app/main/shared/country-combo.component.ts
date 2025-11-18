import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { CountriesListService } from '../shared/countries-list.service';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'country-combo',
    template: `
        <ng-select [clearable]="false"
                    [items]="countries"
                    bindLabel="label"
                    bindValue="value"
                    [disabled]="isDisabled"
                    name="{{name}}"
                    [placeholder]="l('SelectCountry')"
                    name="billingcountry"
                    (change)="selectedCountryChange.emit(selectedCountry)"
                    [(ngModel)]="selectedCountry">
            <ng-template #optionTemplate let-option="item">
                <div class="famfamfam-flags {{option?.value.toLowerCase()}}"></div>
                {{option?.label}}
            </ng-template>
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class CountryComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('countryCombobox') countryComboboxElement: ElementRef;
    @Input() isDisabled: boolean = false;
    countries: Array<any> = this._countriesService.getCountries();
    @Input() selectedCountry: string;
    @Input() name: string;
    @Output() selectedCountryChange: EventEmitter<any> = new EventEmitter<any>();
    
    constructor(
        private _countriesService: CountriesListService,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        //@todo
    }
    
}

