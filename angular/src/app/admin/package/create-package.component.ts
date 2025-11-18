import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import {
    PackageServiceProxy, FeatureServiceProxy, PackageDto, PackageEditionFeatureDto, PackageEditionDto, GetFeatureListDto,
    //PackageEditionPromotionDto,
    PackageFeatureDto
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { SelectFeatureModalComponent } from './select-feature-modal.component';
import { SelectEditionModalComponent } from './select-edition-modal.component';

@Component({
    selector: 'createPackage',
    templateUrl: './create-package.component.html',
})
export class CreatePackageComponent extends AppComponentBase implements OnInit{

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    model: PackageDto;
    selectedModel: any;

    editions: PackageEditionDto[] = [];
    features: GetFeatureListDto[] = [];
    featureValues: PackageEditionFeatureDto[] = [];

    promotion: any;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: PackageServiceProxy,
        private _featureService: FeatureServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
        if (this.selectedModel) this.getDetail();
    }

    initModel() {
        this.model = new PackageDto();
        this.model.sortOrder = 0;
        //this.model.discounts = [];
        //this.model.freeExtraMonths = [];
        this.features = [];
        this.featureValues = [];
        this.editions = [];
        this.isSubmitted = false;
        this.parentLocation = false;
        this.getDefaultFeatures();
    }

    getDetail() {

        this.loading = true;
        this._service.getDetail(this.selectedModel.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.model.id = undefined;
                this.editions = result.editions;
                this.featureValues = result.editionFeatureValues;
                this.features = result.features.map(f => {
                    let feature = new GetFeatureListDto();
                    feature.id = f.featureId;
                    feature.sortOrder = f.sortOrder;
                    feature.name = f.featureName;
                    return feature;
                });

                //this.mapDiscounts();
                //this.mapFreeExtraMonths();
            });
    }

    getDefaultFeatures() {
        this.loading = true;
        this._featureService.getDefaultFeatures()
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.features = result.items;
            });
    }

    getFeatureValue(e, f): PackageEditionFeatureDto {
        return this.featureValues.find(v => v.editionId == e.editionId && v.featureId == f.id);
    }

    //getDiscount(e): PackageEditionPromotionDto {
    //    return this.model.discounts.find(v => v.editionId == e.editionId);
    //}

    //getFreeExtraMonth(e): PackageEditionPromotionDto {
    //    return this.model.freeExtraMonths.find(v => v.editionId == e.editionId);
    //}

    showFeatures() {
        let modalRef = this.modalService.show(
            SelectFeatureModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedFeatures: !this.features ? [] : this.features.map(t => t.id)
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((features) => {
            this.features = features;
            this.mapFeatureValues();
        });
    }

    showEditions() {
        let modalRef = this.modalService.show(
            SelectEditionModalComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedEditions: this.editions
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((editions) => {
            this.editions = editions.sort((a, b) => (a.sortOrder > b.sortOrder) ? 1 : ((b.sortOrder > a.sortOrder) ? -1 : 0));
                
            this.mapFeatureValues();
            //this.mapDiscounts();
            //this.mapFreeExtraMonths();
        });
    }

    mapFeatureValues() {
        if (!this.editions.length || !this.features.length) return;

        if (!this.featureValues.length) this.featureValues = [];

        let values: PackageEditionFeatureDto[] = [];

        this.features.map(f => {
            this.editions.map(e => {
                let find = this.featureValues ? this.featureValues.find(v => v.editionId == e.editionId && v.featureId == f.id) : undefined;
                if (!find) {
                    let featureValue = new PackageEditionFeatureDto();
                    featureValue.editionId = e.editionId;
                    featureValue.featureId = f.id;
                    featureValue.sortOrder = f.sortOrder;
                    featureValue.value = "Yes";
                    values.push(featureValue);
                }
                else {
                    values.push(find);
                }
            });
        });

        this.featureValues = values;
    }

    //mapDiscounts() {
    //    if (!this.editions.length) return;

    //    let values: PackageEditionPromotionDto[] = [];

    //    this.editions.map(e => {
    //        let find = this.model.discounts ? this.model.discounts.find(v => v.editionId == e.editionId) : undefined;
    //        if (!find) {
    //            let promotion = new PackageEditionPromotionDto();
    //            promotion.editionId = e.editionId;
    //            values.push(promotion);
    //        }
    //        else {
    //            values.push(find);
    //        }
    //    });

    //    this.model.discounts = values;
    //}

    //mapFreeExtraMonths() {
    //    if (!this.editions.length) return;

    //    let values: PackageEditionPromotionDto[] = [];

    //    this.editions.map(e => {
    //        let find = this.model.freeExtraMonths ? this.model.freeExtraMonths.find(v => v.editionId == e.editionId) : undefined;
    //        if (!find) {
    //            let promotion = new PackageEditionPromotionDto();
    //            promotion.editionId = e.editionId;
    //            values.push(promotion);
    //        }
    //        else {
    //            values.push(find);
    //        }
    //    });

    //    this.model.freeExtraMonths = values;
    //}


    private save(form, bool: boolean): void {

        this.saving = true;

        this.model.editions = this.editions;
        this.model.features = this.features.map(f => {

            let feature = new PackageFeatureDto();
            feature.featureId = f.id;
            feature.sortOrder = f.sortOrder;
            feature.featureName = f.name;
            return feature;
        });
        this.model.editionFeatureValues = this.featureValues;
      

        this._service.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {       
        this.bsModalRef.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.initModel();      
    }
    
}

