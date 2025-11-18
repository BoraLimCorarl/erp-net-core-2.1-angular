import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { ApiClientServiceProxy, FindTenantsInput, GetReferallListInput, ReferralServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';
import { CacheService } from '@app/main/shared/cache.service';

@Component({
    selector: 'referral-combo',
    template: `
        <ng-select [items]="optionLists"
                   [ngClass]="{'select-error': isValidate}"
                   [multiple]="isMultiple"
                   [placeholder]="placeholder"
                   (change)="select()"
                   [loading]="loading"
                   (search)="changed($event)"
                   bindLabel="label"
                   [clearable]="clearable"
                   bindValue="value"
                   (ngModelChange)="selectedReferralChange.emit($event)"
                   [(ngModel)]="selectedReferral">
        </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ReferralComboComponent extends AppComponentBase implements OnInit {
    modelChanged: Subject<string> = new Subject<string>();
    @ViewChild('referralCombobox') locationComboboxElement: ElementRef;
    cacheName = "referral-combo";
    searchable: boolean = true;
    optionLists: Array<any>;
    @Input() placeholder: string = this.l('Referrals');
    filter: GetReferallListInput;
    @Input() selectedReferral: any;
    @Input() isValidate: boolean = false;
    @Input() isMultiple: boolean = false;
    @Input() clearable: boolean = false;
    @Output() selectedReferralChange: EventEmitter<any> = new EventEmitter<any>();
    loading: boolean;
    constructor(
        private _referralService: ReferralServiceProxy,
        private _cacheService: CacheService,
        injector: Injector
    ) {
        super(injector);
        this.modelChanged.pipe(
            debounceTime(this.debounceTime), // wait debounceTime after the last event before emitting last event
            distinctUntilChanged() // only emit if value is different from previous value
        ).subscribe(res => this.getLists(res));
    }

    changed(text: string) {
        this.modelChanged.next(text);
    }

    ngOnInit(): void {
        this.filter = new GetReferallListInput();
        this.filter.maxResultCount = this.maxResultCount;
        this.selectedReferral = this.selectedReferral ? String(this.selectedReferral) : undefined;
       
            this.getLists();   
    }

    select(): void {
        this.selectedReferralChange.emit(this.selectedReferral);
    }

    getLists(value?: string): void {

        this.loading = true;
        this.filter.filter = value;
        this.filter.isActive = true;
        this._referralService.find(this.filter)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let arrayList = [];
                result.items.map(item => {
                    arrayList.push({
                        label: item.name,
                        value: this.isMultiple ? item.id : item.id.toString()
                    });
                });
                this.optionLists = arrayList;           
            });
    }
    
}

