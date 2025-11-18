import {
    Component, OnInit, ElementRef, ViewChild,
    ViewEncapsulation, Injector, Input, Output, EventEmitter
} from '@angular/core';
import { PropertyServiceProxy, GetPropertyListInput, PropertyDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PermissionName } from '../../shared/common/auth/permission-name.component';

@Component({
    selector: 'item-property-combo',
    template: `
                <ng-select [items]="properties"
                    placeholder="{{l('SelectItem')}}"
                    [ngClass]="{'select-error': isValidate}"
                    (change)="updateSelected($event);"
                    bindLabel="label"
                    bindValue="value"
                    [(ngModel)]="selectedItemProperty">
                </ng-select>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ItemPropertyComboComponent extends AppComponentBase implements OnInit {

    @ViewChild('itemPropertyCombobox') taxComboboxElement: ElementRef;
    @Input() selectedItemProperty: any;
    @Input() isValidate: boolean = false;
    @Input() isHasCreateNew: boolean = false;
    @Output() selectedItemPropertyChange: EventEmitter<any> = new EventEmitter<any>();
    permissionCreate: boolean = this.permission.isGranted(PermissionName.tenant.setup.itemProperties.create);

    searchable: boolean = true;
    filter: GetPropertyListInput;
    properties: Array<any>;
    constructor(
        private _propertyService: PropertyServiceProxy,
        injector: Injector) {
        super(injector)
    }

    ngOnInit(): void {
        let self = this;
        self.filter = new GetPropertyListInput();
        this.selectedItemProperty = this.selectedItemProperty instanceof Array ? this.selectedItemProperty.map(Number) : (this.selectedItemProperty != null || this.selectedItemProperty != undefined) && this.selectedItemProperty ? Number(this.selectedItemProperty) : undefined;
        this.getList();
    }
    
    private getList(): void {
        this._propertyService.find(this.filter).subscribe(result => {
            let arrayList = [];
            result.items.map(item => {
                arrayList.push({
                    label: item.name,
                    value: item.id,
                });
            });
            this.properties = arrayList;
        });
    }
    
    // Function Create popup modal 
    private createNew(): void {
        
    }

    updateSelected(option: any): void {
        this.selectedItemPropertyChange.emit(this.selectedItemProperty);
    }


}
