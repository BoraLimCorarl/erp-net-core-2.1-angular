import { Component, Injector, OnInit, ChangeDetectorRef, AfterContentChecked, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Title } from '@angular/platform-browser';
import { CacheService } from '../../shared/cache.service';
import { NgForm } from '@angular/forms';
import { CreateOrUpdateCashFlowTemplateDto, CashFlowCategoryDto, CashFlowAccountGroupDto, CashFlowTemplateServiceProxy, CashFlowTemplateAccountDetailDto, CashFlowTemplateAccountDto, GetCashFlowCategoryWithAccountOutput, CashFlowTemplateDetailDto, EntityDtoOfNullableOfGuid } from '@shared/service-proxies/service-proxies';
import { BsModalService } from '@node_modules/ngx-bootstrap';
import { CashFlowCategoryComponent } from '../../cash-flow-category/cash-flow-category.component';
import { SelectCashFlowCategoryComponent } from '../../shared/select-cash-flow-category.component';
import { CashFlowAccountGroupComponent } from '../../cash-flow-account-group/cash-flow-account-group.component';
import { finalize } from '../../../../../node_modules/rxjs/operators';
import * as _ from 'lodash';
import { ActivatedRoute } from '../../../../../node_modules/@angular/router';

@Component({
    selector: 'app-update',
    templateUrl: './update.component.html',
    styleUrls: ['./update.component.css'],
    animations: [appModuleAnimation()]
})
export class UpdateComponent extends AppComponentBase implements OnInit, AfterContentChecked {

    model: CreateOrUpdateCashFlowTemplateDto;
    selectedCategories: any[];
    categories: any[];
    accounts: CashFlowTemplateAccountDetailDto[];

    saving: boolean;
    loading: boolean;
    isSubmitted: boolean;
    groupItem: any[];

    cacheName = "false-flow-template-tab";
    @ViewChild('selectCategory') selectCategory: SelectCashFlowCategoryComponent;

    displayAccount: string = "Account............................................................................................................................................................";

    get cashTransferCategories(): any[] {
        return this.categories ? this.categories.filter(s => s.type == 4) : [];
    }
    get cashInOutCategories(): any[] {
        return this.categories ? this.categories.filter(s => s.type != 4) : [];
    }

    constructor(injector: Injector,
        private titleService: Title,
        private _cacheService: CacheService,
        private cdref: ChangeDetectorRef,
        private modalService: BsModalService,
        private _route: ActivatedRoute,
        private _templateService: CashFlowTemplateServiceProxy
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewTemplate") + this.corarlApp);
    }

    activeTap: string;

    ngOnInit() {
        this.initTabFromCache();
        this.getDetail();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache && cache != "" ? cache : 'template';
    }


    initModel() {
        this.model = new CreateOrUpdateCashFlowTemplateDto();
        this.model.categories = [];
        this.model.accounts = [];
        this.selectedCategories = [];
        this.categories = [];
        this.accounts = [];
        this.isSubmitted = false;
        this.getDetail();

    }

    getDetail() {
        let id = this._route.snapshot.params['id'];
        this.loading = true;

        this._templateService.getDetail(id)
            .pipe(finalize(() => { this.loading = false; }))
            .subscribe((result: CashFlowTemplateDetailDto) => {
                this.model = CreateOrUpdateCashFlowTemplateDto.fromJS(result);
                this.accounts = result.accounts;
                this.categories = result.categories;
                this.selectedCategories = result.categories.map(s => s.id);

                this.groupBy();
            });

    }
    

    countItems(c: CashFlowCategoryDto): number {
        let find = this.groupItem.find(s => s.name === c.name);
        return find ? find.values.length : 0;
    }

    ngAfterContentChecked() {
        //  this.filter = new GetTaxListInput();
        this.cdref.detectChanges();
    }

    tabClick(tab: string) {
        this.activeTap = tab;
        this._cacheService.setCache(this.cacheName, this.activeTap);
    }

    //private reset(form: NgForm) {
    //    form.reset();
    //    this.initModel();
    //}

    onSubmit(form: NgForm, clear?: boolean) {
        this.isSubmitted = true;

        if (form.invalid) return;

        if (this.categories == undefined || !this.categories.length) {
            this.message.error(this.l("IsRequired", this.l("Category")));
            return;
        }

        if (this.accounts == undefined || !this.accounts.length) {
            this.message.error(this.l("IsRequired", this.l("Account")));
            return;
        }

        this.model.categories = this.categories;
        this.model.accounts = this.accounts.map(s => CashFlowTemplateAccountDto.fromJS(s));

        this.saving = true;
        this._templateService.update(this.model)
            .pipe(finalize(() => { this.saving = false; }))
            .subscribe(() => {
                if (clear) {
                    //this.reset(form);
                }
                else {
                    this.backToPrevious();
                }
            });

    }

    showSelectAccountGroup(row: CashFlowTemplateAccountDetailDto, inGroup: boolean) {

        let modalRef = this.modalService.show(
            CashFlowAccountGroupComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: CashFlowAccountGroupDto) => {
            if (r) {
                if (inGroup) {
                    row.inAccountGroupId = r.id;
                    row.inAccountGroupName = r.name;
                    row.inAccountGroupSortOrder = r.sortOrder;
                }
                else {
                    row.outAccountGroupId = r.id;
                    row.outAccountGroupName = r.name;
                    row.outAccountGroupSortOrder = r.sortOrder;
                }
            }
        });
    }

    learAccountGroup(row: CashFlowTemplateAccountDetailDto, inGroup: boolean) {
        if (inGroup) {
            row.inAccountGroupId = undefined;
            row.inAccountGroupName = undefined;
            row.inAccountGroupSortOrder = undefined;
        }
        else {
            row.outAccountGroupId = undefined;
            row.outAccountGroupName = undefined;
            row.outAccountGroupSortOrder = undefined;
        }
    }

    showSelectCategory(row: CashFlowTemplateAccountDetailDto) {

        let modalRef = this.modalService.show(
            CashFlowCategoryComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectInput: this.selectCategory,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: CashFlowCategoryDto) => {
            if (r) {
                row.categoryId = r.id;
                row.categoryName = r.name;
                row.categorySortOrder = r.sortOrder;

                this.groupBy();
            }
        });
    }

    showAddCategory() {

        let modalRef = this.modalService.show(
            CashFlowCategoryComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectInput: this.selectCategory,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: CashFlowCategoryDto) => {
            if (r) {
                if (this.categories == undefined) this.categories = [];
                let selected = this.selectedCategories == undefined ? [] : this.selectedCategories.map(s => s);
                let find = this.selectedCategories.find(s => s == r.id);
                if (!find) {
                    selected.push(r.id);
                    this.selectedCategories = selected;
                    this.categories.push(r);
                    this.categories.sort((a, b) => (a.sortOrder > b.sortOrder) ? 1 : ((b.sortOrder > a.sortOrder) ? -1 : 0));
                }
            }
        });
    }

    onCategoryObjChange(items: any[]) {
        if (items) {
            this.categories = items
                .sort((a, b) => (a.sortOrder > b.sortOrder) ? 1 : ((b.sortOrder > a.sortOrder) ? -1 : 0))
                .map(s => s.obj);
        }
    }

    cancel(form?: NgForm) {
        this.backToPrevious();
    }

    private groupBy(): void {

        let groupBy = 'categorySortOrder';
        this.groupItem = _.chain(this.accounts)
            .groupBy(groupBy)
            .map((v, i) => {
                i = v[0].categoryName ? v[0].categoryName : 'Uncategory';

                return {//total field to the same of key of col easy access in frontend
                    name: i,
                    values: _.map(v),
                }
            }).value();
    }

    syncAccounts() {

        let input = new EntityDtoOfNullableOfGuid();
        input.id = this._route.snapshot.params['id'];

        this.loading = true;
       
        this._templateService.syncAccounts(input)
            .pipe(finalize(() => { this.loading = false; }))
            .subscribe((result: CashFlowTemplateAccountDetailDto[]) => {
                this.accounts = result;
                this.groupBy();
            });
    }
}
