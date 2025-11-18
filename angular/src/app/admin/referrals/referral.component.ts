import { Component, Injector, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EntityDtoOfInt64, ReferralServiceProxy } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CreateReferralComponent } from './create-referral.component';
import { UpdateReferralComponent } from './update-referral.component';
import { ViewReferralComponent } from './view-referral.component';


@Component({
    selector: 'app-referral',
    templateUrl: './referral.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class ReferralComponent extends AppComponentBase implements OnInit {

    @ViewChild('dataTable') dataTable: Table;
    @ViewChild('paginator') paginator: Paginator;
    canDelete: boolean = this.isGranted(PermissionName.host.client.referral.delete);
    canEnable: boolean = this.isGranted(PermissionName.host.client.referral.enable);
    canDisable: boolean = this.isGranted(PermissionName.host.client.referral.disable);
    canEdit: boolean = this.isGranted(PermissionName.host.client.referral.update);
    canView: boolean = this.isGranted(PermissionName.host.client.referral.view);
    canCreate: boolean = this.isGranted(PermissionName.host.client.referral.create);
   
    listStatus: any[];
    status: number | undefined;
    isConvert: boolean;
    filters: {
        filterText: string;
        isActive: boolean      
    } = <any>{};

    constructor(
        injector: Injector,
        private _tenantService: ReferralServiceProxy,
        private _activatedRoute: ActivatedRoute,
        private modalService: BsModalService,
        private router : Router
    ) {
        super(injector);

    }

    ngOnInit(): void {
        this.filters.filterText = this._activatedRoute.snapshot.queryParams['filterText'] || '';
        this.listStatus = [{ label: this.l('All'), value: -1 }, { label: this.l('Disabled'), value: 0 }, { label: this.l('Active'), value: 1 }];
    }

    onStatusChange(event?: number) {
      
        if (event == 2) {
            this.isConvert = true;
            this.filters.isActive = undefined;
        }
        else{
            this.filters.isActive = event == 0 ? false : event == 1 ? true : undefined;
            this.isConvert = undefined;
        }
        this.getSignUps();
    }


    getSignUps(event?: LazyLoadEvent) {
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }
        this.primengTableHelper.showLoadingIndicator();

        this._tenantService.getList(
            this.filters.isActive,
            this.filters.filterText,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }



    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    delete(param: any): void {
        let data = new EntityDtoOfInt64({ id: param.id });
        this.message.confirm(
            this.l('DeleteWarningMessage', param.code),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.delete(param.id).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    disable(param: any): void {
        let data = new EntityDtoOfInt64({ id: param.id });
        this.message.confirm(
            this.l('DisableWarningMessage', param.code),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.disable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    enable(param: any): void {
        let data = new EntityDtoOfInt64({ id: param.id });
        this.message.confirm(
            this.l('EnableWarningMessage', param.code),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._tenantService.enable(data).subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('Successfully'));
                    });
                }
            }
        );
    }

    createCustomerRegister() {
        let modalRef = this.modalService.show(
            CreateReferralComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    update(param: any) {
        let modalRef = this.modalService.show(
            UpdateReferralComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: param.id
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    view(param: any) {
        let modalRef = this.modalService.show(
            ViewReferralComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    id: param.id,
                   
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.modalSave.subscribe((result: boolean) => {
            if (result) this.reloadPage();
        });
    }

    generateLink(param :any){     
      let currentUrl = window.location.origin;
      let url = this.router.createUrlTree(['/account/sign-up',param.code]);
      let fullUrl = this.router.serializeUrl(url);
      let link =    currentUrl + fullUrl ;
      this.copyText(link);        
    }   
    copyText(val: string){
        let selBox = document.createElement('textarea');
          selBox.style.position = 'fixed';
          selBox.style.left = '0';
          selBox.style.top = '0';
          selBox.style.opacity = '0';
          selBox.value = val;
          document.body.appendChild(selBox);
          selBox.focus();
          selBox.select();
          document.execCommand('copy');
          document.body.removeChild(selBox);
          this.notify.success(this.l('Successfully'));
        }
}
