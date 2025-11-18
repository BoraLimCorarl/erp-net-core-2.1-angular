import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    CAddress as Address,
    EntityDtoOfGuid, GetListFindLockInput, GetListLockOutput, 
    IssueKitchenOrderServiceProxy,
    GetDetailIssueKitchenOrderDetailOutput
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
@Component({
    selector: 'app-item-issue-kitchen-orders',
    templateUrl: './item-issue-kitchen-order.component.html',
    styleUrls: ['./item-issue-kitchen-order.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemIssueKitchenOrderComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canSeePrice) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canEditAccount) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.delete) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.itemIssue.update) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update);
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    loading: boolean = false;
    model: GetDetailIssueKitchenOrderDetailOutput;
    date: Date;
    billDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
   
    
    constructor(injector: Injector,
        private _itemIssueKitchenOrderService: IssueKitchenOrderServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ViewItemIssueKitchenOrder") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new GetDetailIssueKitchenOrderDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [6,10];
        
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemIssueKitchenOrderService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.model.itemIssueItems = x.itemIssueItems.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            this.date = this.toLocalDate(x.date);
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
        });
    }
  
    close(): void {
        this.backToPrevious();
    }

    viewItemBatchNos() {
    }

}
