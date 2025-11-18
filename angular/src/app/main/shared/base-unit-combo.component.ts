import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import {  PropertyValueServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';


@Component({
    selector: 'base-unit-combo',
    template: `
       <ng-select [items]="itemLists"
                name="{{name}}"
                [ngClass]="{'select-error': isValidate}"
                [disabled]="isDisabled"
                [placeholder]="placeholder"
                [multiple]="isMultiSelect"
                bindLabel="label"
                bindValue="value"
                [loading]="loading"
                (change)="select($event)"
                [(ngModel)]="selected"
                [appendTo]="'body'">
    </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class BaseUnitComboComponent extends AppComponentBase implements OnInit {
    
    searchable: boolean = true;
    itemLists: Array<any> = [];
    @Input() placeholder: string = this.l('Select');
    @Input() name: string;
    @Input() selected: any;
    @Input() isDisabled: boolean;
    @Input() isValidate: boolean = false;
    @Output() selectedChange: EventEmitter<any> = new EventEmitter<any>();
    @Input() isMultiSelect: boolean = false;
     
    loading: boolean;

    constructor(
        private _propertyService: PropertyValueServiceProxy,
        injector: Injector) {
        super(injector);
       
    }


    ngOnInit(): void {
        //this.filter = new GetPropertyValueListInput();
        this.getLists();
    }

    select(params): void {
        this.selectedChange.emit(this.selected);
    }
  
    getLists(): void {
      
        this.loading = true;
        this._propertyService.getBaseUnits()
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.itemLists = result.items.map(f => {
                    return { label: f.code ? f.code + " - " + f.value : f.value, value: f.id };
                });
            });
    }
    
}

