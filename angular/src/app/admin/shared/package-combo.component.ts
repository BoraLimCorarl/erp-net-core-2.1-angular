import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PackageServiceProxy, GetPackageListInput, GetPackageListDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'package-combo',
    template:
    `<ng-select
        name="{{name}}"
        [(ngModel)]="selectedModel"
        (ngModelChange)="selectedModelChange.emit($event)"
        [ngClass]="{'select-error': isValidate}"
        [items]="models"
        bindValue="id"
        [placeholder]="placeholder"
        bindLabel="displayName">
    </ng-select>`
})
export class PackageComboComponent extends AppComponentBase implements OnInit {

   
    models: GetPackageListDto[] = [];
    @Input() placeholder: string = this.l('NotSelect');
    @Input() name: any;
    @Input() isValidate: false;
    @Input() selectedModel: any;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();

    filter: GetPackageListInput = new GetPackageListInput();

    constructor(
        private _packageService: PackageServiceProxy,
        injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        this.filter.isActive = true;
        this._packageService.find(this.filter).subscribe(result => {
            this.models = result.items.map(s => {
                let p = s;
                p['displayName'] = `${s.code} : ${s.name}`;
                return p;
            });
        });
    }
}
