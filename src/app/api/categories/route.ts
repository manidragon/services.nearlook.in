import { NextResponse } from 'next/server';
import { DataService } from '@/lib/dataService';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('all') === 'true';
    const categoryId = searchParams.get('categoryId');

    const categories = includeInactive
      ? (DataService as any).getAllMasterCategories()
      : (DataService as any).getMasterCategories();

    const subcategories = includeInactive
      ? (DataService as any).getAllMasterSubcategories(categoryId || undefined)
      : (DataService as any).getMasterSubcategories(categoryId || undefined);

    return NextResponse.json({
      success: true,
      data: {
        categories,
        subcategories
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, ...data } = body;

    if (type === 'subcategory') {
      const newSub = (DataService as any).createMasterSubcategory(data);
      return NextResponse.json({ success: true, data: newSub });
    }

    const newCat = (DataService as any).createMasterCategory(data);
    return NextResponse.json({ success: true, data: newCat });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { type, id, ...data } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }

    if (type === 'subcategory') {
      const updatedSub = (DataService as any).updateMasterSubcategory(id, data);
      return NextResponse.json({ success: true, data: updatedSub });
    }

    const updatedCat = (DataService as any).updateMasterCategory(id, data);
    return NextResponse.json({ success: true, data: updatedCat });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }

    if (type === 'subcategory') {
      const deleted = (DataService as any).deleteMasterSubcategory(id);
      return NextResponse.json({ success: deleted });
    }

    const deleted = (DataService as any).deleteMasterCategory(id);
    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
